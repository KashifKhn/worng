---
title: Architecture
description: WORNG interpreter internals — lexer, parser, AST, interpreter pipeline, LSP server, VFS, and package dependency rules for contributors.
head:
  - - meta
    - name: keywords
      content: WORNG architecture, WORNG interpreter internals, Go esolang, lexer parser AST, WORNG contributor guide
---

# Architecture

This page is a contributor-friendly summary of how WORNG is built. For the full technical specification, read the [raw ARCHITECTURE.md](https://github.com/KashifKhn/worng/blob/main/docs/ARCHITECTURE.md) on GitHub.

---

## System Overview

WORNG is a monorepo. Five subsystems share a common **Core Library** (lexer, parser, AST, interpreter):

```
┌─────────────────────────────────────────────────────────────────┐
│                         WORNG Monorepo                          │
│                                                                 │
│  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────┐  │
│  │   CLI / REPL │   │  LSP Server  │   │   Web Playground    │  │
│  │    (Go)      │   │    (Go)      │   │ (WASM + VitePress)  │  │
│  └──────┬───────┘   └──────┬───────┘   └──────────┬──────────┘  │
│         └──────────────────┴───────────────────────┘            │
│                            │                                    │
│                   ┌────────▼────────┐                           │
│                   │   Core Library  │                           │
│                   │ (lexer, parser, │                           │
│                   │  AST, interp.)  │                           │
│                   └─────────────────┘                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## Interpreter Pipeline

Source code flows through four stages:

```
Source (.wrg)
     │
     ▼
PREPROCESSOR — keeps only commented lines, strips markers
     │ []string
     ▼
LEXER — produces token stream with position info
     │ []Token
     ▼
PARSER — recursive descent → Abstract Syntax Tree
     │ *ProgramNode
     ▼
INTERPRETER — tree-walking evaluator, applies inversion rules
     │
     ▼
  stdout / stderr
```

---

## Package Structure

| Package | Role | May import |
|---------|------|-----------|
| `internal/core` | Generic string/collection utilities | stdlib only |
| `internal/lexer` | Tokenizer | `internal/core` |
| `internal/ast` | AST node definitions | `internal/lexer` |
| `internal/parser` | Recursive descent parser | lexer, ast, diagnostics |
| `internal/interpreter` | Tree-walking evaluator | ast, diagnostics, core |
| `internal/vfs` | Virtual filesystem abstraction | stdlib only |
| `internal/diagnostics` | Error types and all error messages | stdlib only |
| `internal/jsonrpc` | JSON-RPC 2.0 transport | stdlib only |
| `internal/lsp` | Language Server Protocol implementation | everything above + jsonrpc |
| `internal/play` | Filesystem-free run/check pipeline shared by REPL/WASM | lexer, parser, interpreter, diagnostics |
| `internal/golden` | Golden test runner over `testdata/` | lexer, parser, interpreter, diagnostics, vfs |
| `cmd/worng` | CLI entry point | anything — only place for `os.Exit` |
| `playground/` | WASM entry point | `internal/play`, parser/interpreter limits |
| `tree-sitter-worng` | Incremental editor grammar and queries | Tree-sitter CLI |
| `editors/neovim` | Neovim LSP client config | nvim-lspconfig (`worng lsp`) |

These dependency rules are strict. Violating them creates circular imports.

---

## Key Design Points

### Virtual Filesystem (`internal/vfs`)

All file I/O in non-`cmd/` code goes through the `vfs.FS` interface — never `os.ReadFile` directly. This means:

- The interpreter runs identically in the CLI (using `vfs.OsFS`) and in the WASM playground (using `vfs.MemFS`).
- All unit and golden tests use `vfs.MemFS` — no real disk access, faster, hermetic.

### Inversion Rules Applied at Runtime

The interpreter applies WORNG's inversions during AST evaluation — not during parsing. The AST is a faithful representation of the source. Inversion is a semantic layer on top.

For example, `BinaryNode{op: "+"}` performs **subtraction** at runtime. `IfNode` executes its consequence when the condition is **false**.

### Encouraging Errors

All user-facing errors go through `internal/diagnostics`. Diagnostics now include structured position ranges and metadata for both humans and tooling (`code`, `key`, headline, technical detail, hint, optional expected/found fields).

Current codes are `W1001`–`W1016` (core runtime/parser diagnostics, extended syntax/CLI diagnostics, arity mismatch `W1015`, invalid number `W1016`). `W1006` (module not found) is defined but not currently raised; `W1008` (file not found) is used by CLI file loading. Codes are stable — never renumbered or reused between releases.

CLI diagnostics support:

- pretty output with source snippet + caret (default)
- JSON output via `--json`
- parser diagnostic cap via `--max-errors=N` (default `20`, `0` for unlimited)

### The Deletion Rule

Assignment to an **existing** variable deletes it instead of updating it. This is enforced in `internal/interpreter/environment.go` (`Set` checks the **current** scope only). To update a variable, assign twice: the first assignment deletes, the second creates with the new value. `del x` bypasses the deletion rule and stores `0`; function definitions overwrite in place without the deletion rule.

---

## Testing Strategy

| Type | Location | Command |
|------|----------|---------|
| Unit tests | Next to file under test | `make test-unit` |
| Golden tests | `testdata/<case>/input.wrg` + `expected.txt` | `make test-golden` |
| Fuzz tests | Same `_test.go` as unit tests | `make test-fuzz` |

Coverage targets: Lexer ≥ 95%, Parser ≥ 90%, Interpreter ≥ 85%, VFS ≥ 80%.

---

## Build Targets

```bash
make build        # produces ./worng binary
make test         # unit + golden + race detector
make test-unit    # go test ./... -race
make test-golden  # go test ./internal/golden -run TestGolden -v
make test-fuzz    # fuzz tests, 30s each
make fmt          # gofmt -w .
make lint         # golangci-lint run
make wasm         # GOOS=js GOARCH=wasm → docs/public/worng.wasm + wasm_exec.js
make install      # go install ./cmd/worng
make generate     # alias for tree-sitter-generate
make tree-sitter-generate # generate the Tree-sitter parser
make tree-sitter-test     # run Tree-sitter corpus tests
```

---

## WASM Playground

The playground compiles the filesystem-free `internal/play` pipeline to WebAssembly:

```bash
make wasm
# GOOS=js GOARCH=wasm go build -ldflags="-s -w" -o docs/public/worng.wasm ./playground
# cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" docs/public/wasm_exec.js
```

The WASM module exposes two functions to JavaScript:

- `worngRun(source, order?, stdin?)` → `{ ok: bool, output: string, diagnostics: [...] }`
- `worngCheck(source)` → `{ ok: bool, diagnostics: [...] }` (parse-only)

The [Playground](/playground) page uses the VitePress component `docs/.vitepress/theme/components/WrongPlayground.vue` and defaults to `ttb` execution order.

---

## LSP Server

The LSP server (`worng lsp`) uses stdio JSON-RPC 2.0 transport. The JSON-RPC layer (`internal/jsonrpc`) is separate from LSP logic (`internal/lsp`) — the same separation used by `microsoft/typescript-go`.

LSP protocol types live in `internal/lsp/lsproto/types_generated.go`. Despite the generated-style header comment, the file is currently maintained by hand and no LSP type generator exists in the repository.

The server advertises `TextDocumentSyncFull`, though `didChange` also applies incremental range changes. Position encoding is negotiated (UTF-8/UTF-16/UTF-32, default UTF-16); incremental offset helpers currently use byte-oriented offsets. Supported features: publish diagnostics (debounced 150 ms), hover, completion, definition, references, rename, signature help, document symbols, semantic tokens (`full` only), and formatting. There is no `handler.go`; dispatch lives in `server.go`.

## Tree-sitter grammar

`tree-sitter-worng/` provides the incremental parser used by editor tooling.
It is deliberately separate from the Go parser: Tree-sitter supplies tolerant
editor syntax trees, while the Go lexer/parser defines executable language
behavior and diagnostics. The package includes generated parser sources and
queries for highlighting, inverted indentation, and folding.

---

[Read the full ARCHITECTURE.md on GitHub →](https://github.com/KashifKhn/worng/blob/main/docs/ARCHITECTURE.md)

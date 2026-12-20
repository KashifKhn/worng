---
title: Roadmap
description: WORNG development roadmap — the core interpreter and LSP are complete, Tree-sitter editor parsing is available, and editor integrations are next.
head:
  - - meta
    - name: keywords
      content: WORNG roadmap, WORNG development phases, WORNG LSP, WORNG WASM, esolang roadmap
---

# Roadmap

WORNG is built in five sequential phases. The core interpreter, LSP, and
browser playground are live. Tree-sitter editor parsing is available; VSCode
packaging and Homebrew distribution remain.

---

## Current Status

**Interpreter:** complete (v0.2.0)
**LSP:** complete
**Tree-sitter grammar:** available
**Web playground:** live (WASM + VitePress component)
**Current focus:** editor integrations and release polish

---

## Phase Overview

| Version | Phase | Description | Status |
|---------|-------|-------------|--------|
| `v0.0.1` | 0 | Foundation — repo, CI, docs | ✅ Complete |
| `v0.1.0` | 1 | Core Interpreter — full language, CLI, tests | ✅ Complete |
| `v0.2.0` | 2 | LSP Server + live WASM playground | ✅ Complete |
| `v0.3.0` | 3 | Editor Integrations — Tree-sitter, Neovim; VSCode pending | 🚧 In progress |
| `v0.4.0` | 4 | Web Playground — WASM, live browser execution | ✅ Live (shipped during v0.2.0) |
| `v1.0.0` | 5 | Polish and Publish — release binaries, Homebrew, community | 🚧 In progress (GitHub Releases workflow, install scripts) |

---

## Phase 1 — Core Interpreter ✅

**Delivered:**

- Lexer with all WORNG token types
- Preprocessor (comment/code rule)
- Recursive descent parser
- Tree-walking interpreter with all inversion rules
- Environment with deletion rule and scope inversion
- `wronglib` standard library
- CLI: `worng run`, `worng check`, `worng fmt`, `worng version`
- REPL: `worng run --repl`
- Encouraging structured diagnostics (W1001–W1014) with detail/hint fields
- CLI diagnostic output modes: pretty text and `--json`
- Parser diagnostic limits via `--max-errors`
- Full golden test suite (hello, numbers, strings, booleans, if/else, while, for, variables, functions, scope, fizzbuzz, fibonacci, arrays, error messages)
- Fuzz tests for lexer, parser, interpreter

---

## Phase 2 — LSP Server ✅

**Goal:** Real-time diagnostics, autocomplete, and hover documentation in any LSP-capable editor.

**Planned features:**

- Syntax error diagnostics (debounced re-parse on every change)
- Hover documentation — shows what each WORNG keyword **actually** does
- Keyword and variable autocomplete
- Semantic token highlighting
- Go-to definition (`define funcName` → `call funcName`)
- Document symbols (function list for editor outline)
- `worng lsp` subcommand (stdio transport)

The Phase 2 implementation is complete on `main`. See the [LSP setup guide](/guide/lsp).

---

## Phase 3 — Editor Integrations 🚧

**Goal:** One-click installation in VSCode. Zero-config setup in Neovim.

**Planned deliverables:**

- `tree-sitter-worng` — incremental syntax highlighting grammar
- VSCode extension — syntax highlighting, LSP, snippets, bracket matching (`}` / `{`)
- Neovim plugin — `nvim-lspconfig` integration, tree-sitter parser

The Tree-sitter grammar, generated parser, highlighting, indentation, folding,
and corpus tests are available in `tree-sitter-worng/`. VSCode packaging and a
complete Neovim Tree-sitter registration remain.

---

## Phase 4 — Web Playground ✅ Live

**Goal:** Write and run WORNG in the browser, no install required.

**Delivered:**

- WASM binary compiled from the Go pipeline (`internal/play`) and loaded by `WrongPlayground.vue`
- Textarea-based editor (not Monaco/CodeMirror) with `Ctrl/Cmd+Enter` to run
- Live execution, output panel, structured diagnostics, execution-order selector (`ttb` default, `btt` optional)
- Share via URL fragment (`#code=<base64>`)
- Preset examples dropdown and stdin input for `print`

---

## Phase 5 — Polish and Publish 🚧 In progress

**Goal:** `v1.0.0`. Production-grade, well-documented, discoverable.

**Delivered so far:**

- Custom GitHub Actions release matrix (.github/workflows/release.yml) publishing archives for Linux, macOS, Windows, and FreeBSD plus `worng.wasm` and `checksums.txt`
- Install scripts (`install.sh`, `install.ps1`, `install.bat`) with `--version` and `--no-modify-path`

**Remaining:**

- Homebrew formula: `brew install KashifKhn/worng/worng`
- Algolia DocSearch on this site
- GitHub Discussions
- Lighthouse score ≥ 90 on all metrics
- Tag `v1.0.0`

---

## Contribution Opportunities

Phases 2–5 are open. If you want to contribute:

- [Open issues on GitHub →](https://github.com/KashifKhn/worng/issues)
- [Read the Architecture →](/architecture)
- [Read AGENTS.md](https://github.com/KashifKhn/worng/blob/main/AGENTS.md) for code conventions

---

[View the full ROADMAP.md on GitHub →](https://github.com/KashifKhn/worng/blob/main/docs/ROADMAP.md)

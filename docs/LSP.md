# WORNG LSP Architecture

## Overview

WORNG LSP runs inside `worng lsp` and uses stdio JSON-RPC.

Core modules:

- `internal/jsonrpc`: framing + JSON-RPC transport
- `internal/lsp/server.go`: lifecycle and method dispatch
- `internal/lsp/diagnostics.go`: analysis scheduling + diagnostics publish
- `internal/lsp/semantic.go`: parser/runtime diagnostics used for publishing
- `internal/lsp/features_*`: language features (hover, completion, definition, references/rename, signature, symbols, semantic tokens)
- `internal/lsp/index.go`: workspace symbol index
- `internal/lsp/incremental.go`: incremental document update helpers
- `internal/lsp/formatting.go`: document formatting
- `internal/lsp/cancel.go`: request cancellation support

## Supported Features

- initialize / shutdown / exit lifecycle
- document synchronization: advertises full sync and also applies incremental `didChange` ranges
- publish diagnostics
- hover
- completion (keywords, variables, functions, `wronglib`)
- definition
- references
- rename
- signature help
- document symbols
- semantic tokens (`full` only; legend: keyword, variable, function, string, number, operator, comment)
- document formatting

Position encoding is negotiated during `initialize` (UTF-8/UTF-16/UTF-32, defaulting to UTF-16), but some position helpers operate on byte offsets, so non-ASCII columns may differ from UTF-16 code units.

## Extending LSP

1. Add request/response models in `internal/lsp/lsproto/types_generated.go` (currently hand-written; no code generator exists in the repo).
2. Add a handler branch in `internal/lsp/server.go`.
3. Implement feature logic in `internal/lsp/features_*.go`.
4. Add tests (unit + protocol style) in `internal/lsp/*_test.go`.

## Coverage Gates

CI enforces package coverage floors:

- `internal/jsonrpc >= 95%`
- `internal/lsp >= 95%`

# WORNG Architecture

**Version:** 0.2.0  
**Interpreter Language:** Go  
**Repository Layout:** Monorepo

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Repository Structure](#2-repository-structure)
3. [Interpreter Pipeline](#3-interpreter-pipeline)
4. [Component Specifications](#4-component-specifications)
   - 4.1 [Lexer and Preprocessor](#41-lexer-and-preprocessor)
   - 4.2 [Parser](#42-parser)
   - 4.3 [AST](#43-ast)
   - 4.4 [Interpreter](#44-interpreter)
   - 4.5 [Environment](#45-environment)
   - 4.6 [Error System (Diagnostics)](#46-error-system-diagnostics)
5. [LSP Server](#5-lsp-server)
6. [Tree-sitter Grammar](#6-tree-sitter-grammar)
7. [Editor Integrations](#7-editor-integrations)
8. [Web Playground](#8-web-playground)
9. [CLI](#9-cli)
10. [Testing Architecture](#10-testing-architecture)
11. [Code Generation](#11-code-generation)
12. [Data Flow Diagrams](#12-data-flow-diagrams)
13. [Key Design Decisions](#13-key-design-decisions)

---

## 1. System Overview

WORNG is structured as a monorepo containing these subsystems:

- **CLI interpreter** (`cmd/worng`): `run`, `check`, `fmt`, `lsp`, `version`
- **Core library** (`internal/lexer`, `internal/parser`, `internal/ast`, `internal/interpreter`, `internal/diagnostics`): shared by the CLI, the LSP server, and the playground
- **LSP server** (`internal/lsp`, `internal/jsonrpc`): stdio JSON-RPC language server
- **Shared run/check pipeline** (`internal/play`): filesystem-free runner used by both the CLI REPL and the WASM playground
- **Web playground** (`playground/` compiled to WASM, rendered by the VitePress component in `docs/.vitepress/theme/components/WrongPlayground.vue`)
- **Tree-sitter grammar** (`tree-sitter-worng/`): incremental editor parsing and queries
- **Neovim integration** (`editors/neovim/`): LSP client configuration

The Core Library is the shared foundation. The CLI interpreter, LSP server, and playground all reuse it, so the LSP parses exactly the same way as the runtime.

---

## 2. Repository Structure

```
worng/
│
├── cmd/
│   └── worng/
│       ├── main.go                  ← CLI entry point and command dispatch
│       ├── run.go                   ← `worng run` and REPL logic
│       ├── check.go                 ← `worng check` (parse only)
│       ├── fmt.go                   ← `worng fmt` formatter
│       ├── lsp.go                   ← `worng lsp` stdio server loop
│       ├── sys.go                   ← preprocessor + line-map helpers
│       └── diagnostics_output.go    ← pretty and JSON diagnostic rendering
│
├── internal/
│   ├── core/                        ← Shared low-level utilities (no internal imports)
│   │   ├── collections.go
│   │   ├── stringutil.go
│   │   └── *_test.go
│   │
│   ├── lexer/
│   │   ├── token.go                 ← TokenType (int16), Position, Token
│   │   ├── preprocessor.go          ← comment filtering, markers, source line map
│   │   ├── lexer.go                 ← tokenizer (line/column aware)
│   │   └── *_test.go
│   │
│   ├── parser/
│   │   ├── parser.go                ← recursive descent parser
│   │   └── *_test.go
│   │
│   ├── ast/
│   │   └── nodes.go                 ← all AST node type definitions
│   │
│   ├── diagnostics/
│   │   └── diagnostics.go           ← Diagnostic, WorngError, ErrorList, defaults
│   │
│   ├── interpreter/
│   │   ├── interpreter.go           ← AST walker / evaluator
│   │   ├── environment.go           ← variable scope chains
│   │   ├── values.go                ← runtime value types
│   │   ├── order.go                 ← btt/ttb execution order
│   │   └── *_test.go
│   │
│   ├── vfs/                         ← FS interface: OsFS + MemFS
│   │   ├── vfs.go
│   │   └── vfs_test.go
│   │
│   ├── jsonrpc/                     ← JSON-RPC 2.0 transport (stdlib only)
│   │   ├── jsonrpc.go
│   │   ├── baseproto.go
│   │   └── *_test.go
│   │
│   ├── lsp/
│   │   ├── lsproto/                 ← LSP protocol types (hand-written)
│   │   ├── server.go                ← lifecycle, capabilities, method dispatch
│   │   ├── server_types.go
│   │   ├── diagnostics.go           ← debounced analysis + publish diagnostics
│   │   ├── semantic.go              ← parse/runtime diagnostic collection
│   │   ├── index.go                 ← workspace symbol index
│   │   ├── parseutil.go             ← parser helpers for features
│   │   ├── features_hover.go
│   │   ├── features_hover_docs.go
│   │   ├── features_completion.go
│   │   ├── features_definition.go
│   │   ├── features_references_rename.go
│   │   ├── features_signature.go
│   │   ├── features_symbols.go
│   │   ├── features_semantic_tokens.go
│   │   ├── formatting.go
│   │   ├── incremental.go           ← incremental didChange range application
│   │   ├── cancel.go                ← $/cancelRequest
│   │   ├── search.go
│   │   ├── transport.go
│   │   └── *_test.go
│   │
│   ├── play/                        ← filesystem-free run/check pipeline
│   │   └── play.go
│   │
│   ├── golden/                      ← golden test runner
│   │   └── golden_test.go
│   │
│   ├── fuzzgen/                     ← source generators used by fuzz tests
│   │   └── fuzzgen.go
│   │
│   └── manualtest/                  ← manual/integration checks
│
├── playground/
│   └── main.go                      ← WASM entry point (build tag js && wasm)
│
├── tree-sitter-worng/
│   ├── grammar.js                   ← Tree-sitter grammar definition
│   ├── queries/
│   │   ├── highlights.scm
│   │   ├── indents.scm
│   │   └── folds.scm
│   ├── src/
│   │   ├── parser.c                 ← Generated C parser (do not edit)
│   │   ├── grammar.json
│   │   └── node-types.json
│   ├── package.json
│   ├── tree-sitter.json
│   └── README.md
│
├── editors/
│   └── neovim/
│       ├── lsp.lua                  ← lspconfig client module
│       └── README.md
│
├── testdata/                        ← golden fixtures: <case>/input.wrg + expected.txt
│   │                                  optional: order.txt, stdin.txt, expected_error.txt
│   └── .../
│
├── docs/
│   ├── SPEC.md                      ← language specification
│   ├── ARCHITECTURE.md              ← this document
│   ├── ROADMAP.md / roadmap.md
│   ├── LSP.md / NEOVIM.md
│   ├── RELEASE.md, CHANGELOG.md, WEBSITE.md, ADVERSARIAL-ASSESSMENT.md
│   ├── guide/, language/, examples.md, playground.md, index.md
│   ├── public/                      ← built worng.wasm + wasm_exec.js
│   └── .vitepress/                  ← VitePress site config and theme components
│
├── install.sh, install.ps1, install.bat
├── .github/workflows/               ← CI, fuzz, release workflows
├── go.mod
├── Makefile
├── .golangci.yml
└── README.md
```

Note: `_build/`, `_tools/`, `examples/`, `editors/vscode/`, and tree-sitter bindings do not currently exist in the repository.

---

## 3. Interpreter Pipeline

```
Source File (.wrg)
       │
       ▼
┌─────────────────────────────────────────────────────┐
│  PREPROCESSOR (lexer.PreprocessWithLines)           │
│  - Normalize CRLF → LF                              │
│  - Split lines; keep only commented lines           │
│  - Strip // !! /* */ !* *! markers                  │
│  - Block comments do not nest                       │
│  - Preserve source line numbers (ExecLine.SourceLine)│
└──────────────────────┬──────────────────────────────┘
                       │ []ExecLine
                       ▼
┌─────────────────────────────────────────────────────┐
│  LEXER (lexer.NewWithLineMap)                       │
│  - Character-by-character scan of joined content    │
│  - Produces []Token with line/column (mapped back   │
│    to original source lines)                        │
└──────────────────────┬──────────────────────────────┘
                       │ []Token
                       ▼
┌─────────────────────────────────────────────────────┐
│  PARSER (parser.NewWithFile)                        │
│  - Recursive descent                                │
│  - Produces *ast.ProgramNode plus collected errors  │
│  - Never panics; partial AST + diagnostics          │
└──────────────────────┬──────────────────────────────┘
                       │ *ast.ProgramNode
                       ▼
┌─────────────────────────────────────────────────────┐
│  INTERPRETER (interpreter.NewWithOrderAndFile)      │
│  - Tree-walking evaluator                           │
│  - Applies WORNG inversion rules at runtime         │
│  - Manages environment (variable scopes)            │
│  - Produces side effects (stdout/errors)            │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
                    stdout / stderr
```

The same pipeline exists in `internal/play` without file-system access and is used by the WASM playground and shared run/check callers.

---

## 4. Component Specifications

### 4.1 Lexer and Preprocessor

**Location:** `internal/lexer/`  
**Input:** source string  
**Output:** `[]ExecLine` (preprocessor) then `[]Token` (lexer)

The preprocessor filters source lines, keeping only executable content. Single-line markers are `//` and `!!`. Block comments are opened by `/*` or `!*` and closed by `*/` or `*!`; they do not nest, nested opener lines inside a block are skipped, and text after the close marker on the same line is ignored. Unterminated block comments produce `W1012`; unterminated strings produce `W1011`.

#### Token Types

`TokenType` uses `int16` for compactness. Token names are rendered as strings via `Inspect()` defined on `TokenType` in `token.go`.

```go
type TokenType int16

const (
    // Literals
    TOKEN_NUMBER     TokenType = iota
    TOKEN_STRING               // "..." or '...'
    TOKEN_RAW_STRING           // ~"..." or ~'...' — never reversed on output
    TOKEN_IDENT

    // Keywords
    TOKEN_IF
    TOKEN_ELSE
    TOKEN_WHILE
    TOKEN_FOR
    TOKEN_IN
    TOKEN_MATCH
    TOKEN_CASE
    TOKEN_CALL
    TOKEN_DEFINE
    TOKEN_RETURN
    TOKEN_DISCARD
    TOKEN_PRINT
    TOKEN_INPUT
    TOKEN_IMPORT
    TOKEN_EXPORT
    TOKEN_DEL
    TOKEN_GLOBAL
    TOKEN_LOCAL
    TOKEN_TRUE
    TOKEN_FALSE
    TOKEN_NULL
    TOKEN_NOT
    TOKEN_IS
    TOKEN_AND
    TOKEN_OR
    TOKEN_STOP
    TOKEN_TRY
    TOKEN_EXCEPT
    TOKEN_FINALLY
    TOKEN_RAISE
    TOKEN_BREAK
    TOKEN_CONTINUE
    TOKEN_INPUTLN
    TOKEN_PRINTLN

    // Operators
    TOKEN_PLUS     // + (subtraction in WORNG)
    TOKEN_MINUS    // - (addition in WORNG)
    TOKEN_STAR     // * (division in WORNG)
    TOKEN_SLASH    // / (multiplication in WORNG)
    TOKEN_PERCENT  // % (exponentiation in WORNG)
    TOKEN_STARSTAR // ** (modulo in WORNG)
    TOKEN_EQ       // ==
    TOKEN_NEQ      // !=
    TOKEN_LT       // <
    TOKEN_GT       // >
    TOKEN_LTE      // <=
    TOKEN_GTE      // >=
    TOKEN_ASSIGN   // =
    TOKEN_TILDE    // ~ not followed by a quote (syntax error)

    // Comment tokens — preserved for the preprocessor
    TOKEN_SLASHSLASH           // //
    TOKEN_BANGBANG             // !!
    TOKEN_BLOCK_COMMENT_OPEN   // /*
    TOKEN_BLOCK_COMMENT_CLOSE  // */
    TOKEN_WBLOCK_COMMENT_OPEN  // !*
    TOKEN_WBLOCK_COMMENT_CLOSE // *!
    TOKEN_COMMENT_CONTENT

    // Delimiters
    TOKEN_LBRACE   // } opens a block in WORNG
    TOKEN_RBRACE   // { closes a block in WORNG
    TOKEN_LPAREN   // (
    TOKEN_RPAREN   // )
    TOKEN_LBRACKET // [
    TOKEN_RBRACKET // ]
    TOKEN_COMMA    // ,
    TOKEN_DOT      // .

    // Control
    TOKEN_NEWLINE
    TOKEN_EOF
    TOKEN_ILLEGAL
)
```

#### Token Struct

```go
type Token struct {
    Type    TokenType
    Literal string
    Line    int
    Column  int
}

type Position struct {
    Line   int
    Column int
}
```

#### Lexer Responsibilities

1. Skip spaces and tabs; track line/column positions
2. Recognize all keyword tokens (case-sensitive)
3. Scan number literals including decimal floats and scientific notation (`1.5e2`)
4. Scan single- and double-quoted strings with escapes `\n \t \\ \" \'`; unknown escapes drop the backslash
5. Recognize `~` before a quoted string as `TOKEN_RAW_STRING`; a bare `~name` produces `TOKEN_TILDE` and a syntax error (`W1007`)
6. Recognize `**` before `*` (longer match wins)
7. Preserve comment-marker tokens for the preprocessor and attach source positions to every token

---

### 4.2 Parser

**Location:** `internal/parser/`  
**Input:** `[]Token`  
**Output:** `*ast.ProgramNode` plus `[]error`  
**Strategy:** Recursive descent

The parser is a hand-written recursive descent parser with no parser generator. Each grammar rule in the EBNF (SPEC.md §15) maps directly to a parsing function.

#### Key Parsing Functions

```
Parse()                  → ProgramNode + collected errors
parseStatement()         → Statement (dispatch by lookahead)
parseIfStmt()            → IfNode
parseWhileStmt()         → WhileNode
parseForStmt()           → ForNode
parseMatchStmt()         → MatchNode
parseCaseClause()        → CaseClause
parseFuncDefStmt()       → FuncDefNode
parseAssignStmt()        → AssignNode
parseReturnStmt()        → ReturnNode
parseDiscardStmt()       → DiscardNode
parseInputStmt()         → InputNode
parseInputlnStmt()       → InputlnNode
parsePrintExpr()         → PrintNode (statement or expression)
parsePrintlnExpr()       → PrintlnNode (statement or expression)
parseImportStmt() / parseExportStmt()
parseDelStmt() / parseScopeStmt()
parseRaiseStmt()         → RaiseNode
parseTryStmt()           → TryNode
parseExprStmt()          → ExprStmt
parseExpression()        → entry to precedence parsing
parseOr() / parseAnd() / parseNot() / parseIs()
parseComparison() / parseTerm() / parseFactor() / parseUnary()
parsePrimary() / parsePostfix()
parseFuncRefExpr()       → FuncRefNode (`call name`)
parseArrayLiteral()      → ArrayLiteral
parseDefineCallExpr()    → FuncCallNode expression
parseQualifiedCallFromIdent() → qualified calls (e.g. wronglib.len)
parseQualifiedIdent()    → dotted identifier path
parseBlockBody()         → BlockNode
```

#### Error Recovery

When the parser encounters a syntax error, it:
1. Records the error with position and expected/found tokens
2. Advances past the bad token (sync-to-next-line recovery)
3. Continues parsing to find more errors
4. Never crashes — always returns a partial AST

Parser nesting limits: expressions 5,000 (`SetMaxExprDepth`), statements/blocks 2,000 (`maxBlockDepth`), both reporting `W1004`.

---

### 4.3 AST

**Location:** `internal/ast/nodes.go`

All AST nodes implement a common `Node` interface (positions are stored in a `Position` field and returned by `Pos()`, distinct from `lexer.Position`):

```go
type Position struct {
    Line   int
    Column int
}

type Node interface {
    TokenLiteral() string
    Pos() Position
}

type Statement interface {
    Node
    statementNode()
}

type Expression interface {
    Node
    expressionNode()
}
```

#### Core Node Types

All nodes use `Position Position` (not `Pos`). Fields:

```go
type ProgramNode struct { Statements []Statement; Position }
type BlockNode   struct { Statements []Statement; Position }

// Statements
type IfNode struct {
    Condition   Expression
    Consequence *BlockNode
    Alternative *BlockNode
    Position    Position
}
type WhileNode struct { Condition Expression; Body *BlockNode; Position }
type ForNode   struct { Variable string; Iterable Expression; Body *BlockNode; Position }
type AssignNode struct { Name string; Value Expression; Position }
type FuncDefNode struct { Name string; Params []string; Body *BlockNode; Position }
type FuncCallNode struct {
    Name     string
    Args     []Expression
    Position Position
}
type ReturnNode   struct { Value Expression; Position }
type DiscardNode  struct { Value Expression; Position }
type DelNode      struct { Name string; Position }
type InputNode    struct { Value Expression; Position }
type InputlnNode  struct { Value Expression; Position }
type PrintlnNode  struct { Prompt Expression; Position }
type PrintNode    struct { Prompt Expression; Position }
type ImportNode   struct { Name string; Position }
type ExportNode   struct { Name string; Position }
type StopNode     struct { Position Position }
type RaiseNode    struct { ErrorName string; Message Expression; Position }
type TryNode      struct {
    Body     *BlockNode
    Except   *ExceptClause
    Finally  *FinallyClause
    Position Position
}
type ExceptClause  struct { ErrVar string; Body *BlockNode; Position }
type FinallyClause struct { Body *BlockNode; Position }
type BreakNode     struct { Position Position }
type ContinueNode  struct { Position Position }
type ScopeNode     struct { Keyword string; Name string; Position } // "global" or "local"
type MatchNode     struct { Subject Expression; Cases []*CaseClause; Position }
type CaseClause    struct { Pattern Expression; Body *BlockNode; Position } // Pattern nil = wildcard
type ExprStmt      struct { Expr Expression; Position }

// Expressions
type FuncRefNode struct { Name string; Position } // `call <name>` as an expression
type IndexNode struct {
    Collection Expression
    Index      Expression
    Position   Position
}
type BinaryNode struct {
    Left     Expression
    Operator lexer.TokenType
    Right    Expression
    Position Position
}
type UnaryNode struct {
    Operator lexer.TokenType
    Operand  Expression
    Position Position
}
type IdentNode struct { Name string; Position }
type NumberLiteral struct { Value float64; Position }
type StringLiteral struct {
    Value    string
    Raw      bool // true if prefixed with ~ — never reversed on output; flag is permanent
    Position Position
}
type BoolLiteral  struct { Value bool; Position } // written value; inverts to stored form at eval
type NullLiteral  struct { Position Position }
type ArrayLiteral struct { Elements []Expression; Position }
```

`FuncCallNode`, `FuncRefNode`, `IndexNode`, `PrintNode`, `PrintlnNode` implement both `Statement` and `Expression` where noted in source (`FuncCallNode`, `PrintNode`, `PrintlnNode` are both).

---

### 4.4 Interpreter

**Location:** `internal/interpreter/interpreter.go`  
**Strategy:** Tree-walking evaluator

The interpreter walks the AST and applies WORNG's inversion rules during evaluation.

#### Inversion Rules Applied at Runtime

| AST Node / Operation | Inversion Applied |
|----------------------|-------------------|
| `BinaryNode` with `+` | Performs subtraction |
| `BinaryNode` with `-` | Performs addition |
| `BinaryNode` with `*` | Performs division (zero → `W1003`) |
| `BinaryNode` with `/` | Performs multiplication |
| `BinaryNode` with `%` | Performs exponentiation (NaN/Inf → `W1016`) |
| `BinaryNode` with `**` | Performs modulo (zero → `W1003`) |
| `BinaryNode` with `==` / `!=` / `>` / `<` / `>=` / `<=` | Inverted comparisons (`!=`, `==`, `<`, `>`, `<=`, `>=`) |
| `And` / `Or` | Logical OR / logical AND (no short-circuit) |
| `not x` | Identity — returns `x` unchanged |
| `is x` | Negates a bool value (type error `W1002` for non-bool) |
| `IfNode` | Executes consequence when condition is false; `else` when true |
| `WhileNode` | Loops while condition is false; capped at 10,000 iterations per loop (`W1009`) |
| `ForNode` | Iterates array in reverse; non-array → `W1002` |
| `NumberLiteral` | Stored as additive inverse; displayed negated; `%g` format |
| `StringLiteral` (regular) | Reversed on output (rune-wise) |
| `StringLiteral` (raw, `Raw=true`) | Output as-is; raw flag travels with value |
| `BoolLiteral` with `true` | Stores/evaluates as false |
| `BoolLiteral` with `false` | Stores/evaluates as true |
| `AssignNode` | Deletes if the name exists in the target scope; otherwise creates |
| `ReturnNode` | Discards value, returns null |
| `DiscardNode` | Returns value to caller |
| `FuncDefNode` (`call`) | Registers function; overwrites in place (no deletion rule) |
| `FuncCallNode` (`define`) | Executes function; args bound in reverse order; arity mismatch → `W1015` |
| `BreakNode` | Behaves as continue |
| `ContinueNode` | Behaves as break |
| `InputNode` / `InputlnNode` | Writes value to stdout (currently both add a newline) |
| `PrintNode` / `PrintlnNode` | Reads a line from stdin (optional prompt printed without newline; strips `\n`/`\r`; currently identical) |
| `ImportNode` | Removes module from namespace map and deletes variable from current scope |
| `ExportNode` | Marks module in namespace map and assigns raw string variable via deletion rule |
| `DelNode` | Creates or resets variable to `0` in current scope; does not use deletion rule |
| `ScopeNode` | `local` makes assignments target outermost scope; `global` makes them target current scope |
| `TryNode` | `try` body never runs; `except` body always runs; `finally` runs only if `except` exits via return/discard/break/continue |
| `RaiseNode` | No-op (parsed, never raises) |
| `StopNode` | Immediately raises `W1009` |
| `IndexNode` | Array indexing; fractional index → `W1002`; out-of-range → `W1005` |
| `MatchNode` | Non-matching specific cases all execute; wildcard runs when ≥1 specific case matched; structural equality |

Values (`values.go`): `NumberValue{Stored}`, `StringValue{Value, Raw}`, `BoolValue{Stored}`, `NullValue`, `ArrayValue{Elements}`, `FunctionValue{Def, Env}`.

Interpreter limits: max eval depth 20,000 (`SetMaxEvalDepth`), max call depth 5,000 (`SetMaxCallDepth`), max while iterations 10,000 per loop. All overflow/limit failures use `W1004` or `W1009` as appropriate.

#### Interpreter Interface

```go
type Interpreter struct {
    env         *Environment
    stdout      io.Writer
    stdin       *bufio.Reader
    order       ExecutionOrder
    scopeGlobal map[string]bool
    modules     map[string]bool
    callDepth   int
    sourceFile  string
}

func New(stdout io.Writer, stdin io.Reader) *Interpreter
func NewWithOrder(stdout io.Writer, stdin io.Reader, order ExecutionOrder) *Interpreter
func NewWithOrderAndFile(stdout io.Writer, stdin io.Reader, order ExecutionOrder, file string) *Interpreter

func (i *Interpreter) Run(program *ast.ProgramNode) error
func (i *Interpreter) Eval(node ast.Node) (Value, error)
```

`Run` schedules top-level statements according to the execution order: `btt` (default) in reverse, `ttb` forward. Block and function bodies always execute in source order.

---

### 4.5 Environment

**Location:** `internal/interpreter/environment.go`

The environment is a chain of scopes (a linked list of maps).

```go
type Environment struct {
    store map[string]Value
    outer *Environment
}

func NewEnvironment() *Environment
func NewEnclosedEnvironment(outer *Environment) *Environment

func (e *Environment) Get(name string) (Value, bool)
func (e *Environment) Set(name string, val Value) bool // true if created, false if deleted
func (e *Environment) Del(name string) Value           // stores 0 in current scope
func (e *Environment) Delete(name string) bool
func (e *Environment) SetGlobal(name string, val Value) // stores in outermost scope
```

`Get` searches the current scope and then enclosing scopes. `Set` applies the deletion rule only against the **current** scope: if the name exists there it deletes it and returns `false`; otherwise it creates it and returns `true`. The interpreter's `setWithDeletionRule` helper wraps this behavior.

**WORNG Scope Rules:**
- Blocks do not create a new runtime scope; only function calls do.
- `global x` → assignments to `x` target the **current scope** (inverted meaning: "local").
- `local x` → assignments to `x` target the **outermost scope** (inverted meaning: "global"), via `SetGlobal`.
- Reads always search current then outer scopes regardless of the scope mode.

---

### 4.6 Error System (Diagnostics)

**Location:** `internal/diagnostics/diagnostics.go`

All diagnostic definitions live in a single file alongside the `WorngError` type. Each diagnostic has a stable numeric `Code` (never reused), a `Category`, a `Key` (for tooling lookup), and a `Text` template with `{0}`, `{1}` placeholders.

**Contract:** codes are stable across releases. Never renumber or remove an existing code; retire it by leaving it defined but unused.

```go
type Category int

const (
    CategoryError   Category = iota
    CategoryWarning
    CategoryInfo
)

type Diagnostic struct {
    Code     int
    Category Category
    Key      string
    Text     string // may contain {0}, {1}, ... format placeholders
}

var (
    UndefinedVariable      = Diagnostic{Code: 1001, Category: CategoryError, Key: "undefined_variable", ...}
    TypeMismatch           = Diagnostic{Code: 1002, Category: CategoryError, Key: "type_mismatch", ...}
    DivisionByZero         = Diagnostic{Code: 1003, Category: CategoryError, Key: "division_by_zero", ...}
    StackOverflow          = Diagnostic{Code: 1004, Category: CategoryError, Key: "stack_overflow", ...}
    IndexOutOfBounds       = Diagnostic{Code: 1005, Category: CategoryError, Key: "index_out_of_bounds", ...}
    ModuleNotFound         = Diagnostic{Code: 1006, Category: CategoryError, Key: "module_not_found", ...}
    SyntaxError            = Diagnostic{Code: 1007, Category: CategoryError, Key: "syntax_error", ...}
    FileNotFound           = Diagnostic{Code: 1008, Category: CategoryError, Key: "file_not_found", ...}
    InfiniteLoop           = Diagnostic{Code: 1009, Category: CategoryError, Key: "infinite_loop", ...}
    IllegalToken           = Diagnostic{Code: 1010, Category: CategoryError, Key: "illegal_token", ...}
    UnterminatedString     = Diagnostic{Code: 1011, Category: CategoryError, Key: "unterminated_string", ...}
    UnterminatedBlockComment = Diagnostic{Code: 1012, Category: CategoryError, Key: "unterminated_block_comment", ...}
    InvalidExecutionOrder  = Diagnostic{Code: 1013, Category: CategoryError, Key: "invalid_execution_order", ...}
    InvalidMaxErrors       = Diagnostic{Code: 1014, Category: CategoryError, Key: "invalid_max_errors", ...}
    ArityMismatch          = Diagnostic{Code: 1015, Category: CategoryError, Key: "arity_mismatch", ...}
    InvalidNumber          = Diagnostic{Code: 1016, Category: CategoryError, Key: "invalid_number", ...}
)
```

`ModuleNotFound` (`W1006`) is defined but currently not raised: unknown module calls fall through to undefined-variable `W1001`. `FileNotFound` (`W1008`) is used by CLI file loading.

**`WorngError`** wraps a `Diagnostic` with source position and structured metadata:

```go
type Position struct {
    File      string
    Line      int
    Column    int
    EndLine   int
    EndColumn int
}

type WorngError struct {
    Diag     Diagnostic
    Pos      Position
    Args     []string  // substituted into Diag.Text
    Detail   string    // technical detail
    Hint     string    // suggested fix
    Expected []string  // optional parser expectation set
    Found    string    // optional observed token/value
}

func New(d Diagnostic, pos Position, args ...string) *WorngError
func (e *WorngError) Error() string  // renders headline plus optional detail/hint
```

`ErrorList` aggregates parser errors and caps its `Error()` rendering at 10 items (with a summary line for the remainder; the full slice remains in `Items`).

CLI commands `run` and `check` can emit diagnostics in two forms:
- pretty text (default) with source snippet and caret
- JSON (`--json`) with fields: `code`, `key`, `severity`, `file`, `line`, `column`, `endLine`, `endColumn`, `message`, `detail`, `hint`, `expected`, `found`

Both commands support `--max-errors=N` (default `20`, `0` for unlimited).

---

## 5. LSP Server

**Location:** `internal/lsp/`  
**Transport:** stdio (JSON-RPC 2.0)  
**Protocol:** Language Server Protocol 3.17

### Architecture

The JSON-RPC transport layer lives in its own package (`internal/jsonrpc/`) separate from LSP logic — the same separation used by `microsoft/typescript-go`. LSP protocol types live in `internal/lsp/lsproto/types_generated.go`; despite the generated-style header, they are currently maintained by hand and no generator exists in the repository.

Method dispatch happens in `internal/lsp/server.go` (`Handle`). There is no `handler.go`. Document changes are debounced (150 ms default via `WithDebounceMillis`).

### LSP Capabilities (as advertised)

| Capability | Value |
|------------|-------|
| `positionEncoding` | negotiated from client's `general.positionEncodings` (UTF-8/UTF-16/UTF-32), default UTF-16 |
| `textDocumentSync` | `TextDocumentSyncFull` (`1`) |
| `hoverProvider` | `true` |
| `definitionProvider` | `true` |
| `referencesProvider` | `true` |
| `renameProvider` | `true` |
| `documentFormattingProvider` | `true` |
| `signatureHelpProvider` | trigger characters `(` and `,` |
| `documentSymbolProvider` | `true` |
| `completionProvider` | trigger character `.`; `resolveProvider: false` |
| `semanticTokensProvider` | full only; legend types `keyword, variable, function, string, number, operator, comment`; no modifiers |

`didChange` handling accepts both full-document changes (range nil) and incremental range changes (applied via `incremental.go`). Incremental offset helpers currently use byte-oriented offsets, so non-ASCII columns may differ from negotiated UTF-16 positions.

### LSP Features

| Feature | Description |
|---------|-------------|
| `textDocument/publishDiagnostics` | Debounced preprocessor/parser diagnostics plus semantic undefined-variable checks |
| `textDocument/completion` | Keywords, variables, functions, `wronglib` members |
| `textDocument/hover` | Explains what a keyword ACTUALLY does in WORNG |
| `textDocument/semanticTokens/full` | Semantic highlighting |
| `textDocument/definition` | Go-to function/assignment definition (top-level index) |
| `textDocument/references` | Textual search for usages |
| `textDocument/rename` | Textual rename |
| `textDocument/signatureHelp` | Function signature help |
| `textDocument/documentSymbol` | Top-level functions and variables |
| `textDocument/formatting` | Formats WORNG source |
| `$/cancelRequest` | Marks request canceled |

### Hover Example

When hovering over `if` in the editor:

```
WORNG: if
─────────────────────────────────
You think: Executes block when condition is true.
Reality:   Executes block when condition is FALSE.

Example:
  // if x == 5 }    ← runs when x IS NOT 5
  //     input "hi"
  // {

See: WORNG Spec §9.1
```

### Diagnostics

The LSP preprocesses/parses the document on open/change (debounced) and publishes diagnostics produced by the lexer, preprocessor, and parser, plus semantic undefined-variable checks against top-level definitions. Full runtime evaluation errors are not reported by the LSP indexer.

---

## 6. Tree-sitter Grammar

**Location:** `tree-sitter-worng/`

Tree-sitter generates an incremental, error-tolerant C parser from `grammar.js`. This is used by editors for syntax highlighting, inverted indentation, and folding queries. It is separate from the Go parser; the Go lexer/parser remains authoritative for execution and diagnostics.

### Layout

- `grammar.js` — grammar definition (includes all statement forms, inverted braces, qualified identifiers, raw strings)
- `src/parser.c` (generated, do not edit), `src/grammar.json`, `src/node-types.json`
- `queries/highlights.scm`, `queries/indents.scm`, `queries/folds.scm`
- `tree-sitter.json`, `package.json`, `README.md`

### Queries

Highlight queries classify keywords, inverted operators, literals, inverted brackets (`}`/`{`), and executable comment markers. Indent queries invert block indent behavior. Fold queries fold `} ... {` blocks.

---

## 7. Editor Integrations

### 7.1 Neovim LSP

**Location:** `editors/neovim/`

- `lsp.lua` — defines a custom `lspconfig.worng_lsp` config with `cmd = { 'worng', 'lsp' }`, filetype `worng`, root patterns `.git`/`go.mod`, and `single_file_support = true`
- `README.md` — setup notes pointing to `docs/NEOVIM.md`

Tree-sitter setup and filetype detection are documented in `docs/guide/neovim.md` and `docs/NEOVIM.md`; the repository does not ship a separate `lua/worng/init.lua` or `ftdetect` directory. There is currently no VSCode extension in the repository.

---

## 8. Web Playground

**Location:** `playground/main.go` (build tag `js && wasm`), rendered by `docs/.vitepress/theme/components/WrongPlayground.vue`.

The web playground compiles the WORNG pipeline to **WebAssembly** using Go's built-in WASM target and embeds it in the VitePress docs site.

### Compilation

```bash
make wasm
# GOOS=js GOARCH=wasm go build -ldflags="-s -w" -o docs/public/worng.wasm ./playground
# cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" docs/public/wasm_exec.js
```

The CI build target compiles the same package to `playground/worng.wasm`.

### Architecture

```
Browser (VitePress component WrongPlayground.vue)
  │
  ├── docs/public/worng.wasm      ← Compiled Go pipeline (internal/play)
  ├── docs/public/wasm_exec.js    ← Go WASM runtime bridge
  └── window.worngRun / window.worngCheck
```

Because `internal/play` is filesystem-free, the same source pipeline runs natively (REPL/shared callers) and under WASM. To stay within the browser's smaller JS stack, `playground/main.go` lowers parser expression depth to 300, interpreter call depth to 1,000, and eval depth to 12,000 at startup.

### WASM API

```go
js.Global().Set("worngRun", js.FuncOf(runWorng))
js.Global().Set("worngCheck", js.FuncOf(checkWorng))
```

- `window.worngRun(source, order?, stdin?)` returns `{ ok: bool, output: string, diagnostics: Array<{code,key,message,detail,hint,line,column}> }`
- `window.worngCheck(source)` performs parse-only checking and returns `{ ok: bool, diagnostics: [...] }`

The component defaults to `ttb` execution order, offers a `btt` selector, includes example programs, supports a stdin field (used by `print`), and emits diagnostics with line/column positions.

---

## 9. CLI

**Location:** `cmd/worng/main.go`

### Commands

```
worng run [--order=btt|ttb] [--json] [--max-errors=N] <file>    Run a .wrg file
worng run [--order=btt|ttb] --repl                             Interactive REPL
worng check [--order=btt|ttb] [--json] [--max-errors=N] <file> Parse without running (ignores --order)
worng fmt <file>                                               Format in-place
worng lsp                                                      Start the LSP server over stdio
worng version                                                  Print version (prints `0.2.0`)
```

- No arguments prints usage and exits `2`.
- Exit codes: `0` success, `1` language/runtime error, `2` usage/flag error. `fmt` follows the same 0/1/2 convention.
- `run --json` captures stdout output separately from diagnostics; running a program with `--json` makes errors machine-readable.
- `check` is parse-only; the LSP additionally requires valid tokens from the preprocessor.

### REPL

The REPL accepts WORNG's comment-based syntax. Each line must start with `//` or `!!` to be executed. Non-comment lines are silently ignored (consistent with file execution). Lines are evaluated one at a time.

```
$ worng run --repl
WORNG v0.2.0 — Type // or !! followed by WORNG code.
>>> // x = 5
>>> // input x
5
>>> this line is ignored
>>> // input x - 3
8
>>>
```

---

## 10. Testing Architecture

### Strategy

| Layer | Type | Tool | Location |
|-------|------|------|----------|
| Lexer / preprocessor | Unit + fuzz | `go test` | `internal/lexer/` |
| Parser | Unit + fuzz | `go test` | `internal/parser/` |
| Interpreter | Unit + fuzz | `go test` | `internal/interpreter/` |
| Core utilities | Unit + fuzz | `go test` | `internal/core/` |
| Full pipeline | Golden files | `go test` | `internal/golden/golden_test.go` + `testdata/` |
| Play pipeline | Unit | `go test` | `internal/play/` |
| LSP server | Unit + protocol + fuzz | `go test` | `internal/lsp/` |
| JSON-RPC | Unit + fuzz | `go test` | `internal/jsonrpc/` |
| VFS | Unit | `go test` | `internal/vfs/` |
| CLI | Unit | `go test` | `cmd/worng/` |

Fuzz targets include `FuzzLexer`, `FuzzParser`, `FuzzInterpreter`, plus fuzz tests in `internal/lsp`, `internal/jsonrpc`, `internal/core`, and `internal/lexer`.

### Golden File Format

Fixtures live in `testdata/` at the repo root. The runner is in `internal/golden/golden_test.go` (`make test-golden` runs `go test ./internal/golden -run TestGolden -v`).

```
testdata/
  <case>/
    input.wrg            ← source file (required)
    expected.txt         ← exact expected stdout (required)
    order.txt            ← optional: btt or ttb (default btt)
    stdin.txt            ← optional: simulated user input
    expected_error.txt   ← optional: expected error substring (and "*.wrg:" path check)
```

The runner:
1. Iterates `testdata/*/input.wrg`
2. Uses `vfs.NewMemFS()` for the input file
3. Preprocesses, parses (with line map and filename `input.wrg`), and runs with the fixture's execution order and stdin
4. Compares captured stdout against `expected.txt`, or checks the error substring against `expected_error.txt`
5. Writes `actual.txt` into the fixture's in-memory FS on mismatch (not to real disk)

All current fixtures use `order.txt` = `ttb`.

### Coverage Targets

| Component | Target Coverage |
|-----------|----------------|
| Lexer | 95% |
| Parser | 90% |
| Interpreter | 85% |
| Core | 80% |
| Diagnostics | 80% |
| VFS | 80% |
| `internal/jsonrpc` | 95% |
| `internal/lsp` | 95% |

CI enforces the `internal/jsonrpc` and `internal/lsp` thresholds in `.github/workflows/ci.yml`.

---

## 11. Code Generation

- `make generate` currently aliases `make tree-sitter-generate`, which runs `npx --yes tree-sitter-cli generate` inside `tree-sitter-worng/` to regenerate `src/parser.c` and related generated files.
- `internal/lsp/lsproto/types_generated.go` is currently hand-written (250 lines) despite its `Code generated ... DO NOT EDIT.` header; no LSP type generator or `_tools/` directory exists in the repository.
- No `//go:generate` directives are used for Go source.

---

## 12. Data Flow Diagrams

### Variable Assignment with Deletion Rule

```
Source: // x = 10

Preprocessor: strips "// " → "x = 10"
Lexer: [IDENT("x"), ASSIGN, NUMBER(10)]
Parser: AssignNode{ Name: "x", Value: NumberLiteral{10} }

Interpreter.evalNode(AssignNode):
  ├── Evaluate RHS (10 stored as -10)
  ├── target = current env, or outermost env if `local x` was declared
  ├── setWithDeletionRule(target, "x", value):
  │     x exists in target.store?
  │       YES → delete x (do not store the value)
  │       NO  → store x = value
  └── expression/statement result is null
```

### Function Call (define keyword)

```
Source: // define add(3, 7)

Parser: FuncCallNode{ Name: "add", Args: [3, 7] }

Interpreter.evalNode(FuncCallNode):
  ├── Evaluate args: [3, 7]
  ├── Check arity (mismatch → W1015)
  ├── Look up "add" in env → FunctionValue{Def: FuncDefNode{Params: [a, b]}, Env}
  ├── Reverse args for binding: a=7, b=3
  ├── Check call depth (limit → W1004)
  ├── Create new enclosed Environment over the function's defining env
  ├── Eval body statements
  └── Return value from `discard` (or null for `return` / normal completion)
```

### Error Reporting Flow

```
preprocess error / lexer error / parser errors
        │
        ▼
diagnostics.WorngError / ErrorList (stable Code + Key + Detail/Hint)
        │
        ├── CLI pretty formatter (file:line:col: [Wxxxx] message + snippet/caret)
        ├── CLI --json formatter (structured fields)
        ├── play.Result diagnostics (WASM)
        └── LSP publishDiagnostics
```

---

## 13. Key Design Decisions

### Why Go for the interpreter?

1. **Single binary distribution** — `go build` produces one executable with no runtime dependencies
2. **WASM support** — Go compiles to WASM natively (`GOARCH=wasm`), enabling the web playground
3. **Good stdlib for LSP** — JSON handling, concurrency for the LSP server
4. **Fast enough** — WORNG is a toy language; Go's performance is vastly more than sufficient
5. **Simple concurrency** — goroutines for LSP server without complexity of async/await

### Why recursive descent (not a parser generator)?

1. **No external dependencies** — the parser is pure Go
2. **Easy to understand and modify** — each grammar rule is a function
3. **Better error messages** — hand-written parsers can produce more contextual errors
4. **WORNG's grammar is simple** — no ambiguities that would require a more powerful parser

### Why tree-sitter separately from the Go parser?

The Go parser is the **authoritative** parser for execution. Tree-sitter is a **separate** incremental parser for editor tooling. They are kept in sync via the formal EBNF grammar in SPEC.md. This separation means:
- Tree-sitter can be used in editors without the Go runtime
- The interpreter doesn't depend on tree-sitter's C library
- Each can evolve independently for its use case

### Why stdio for LSP transport?

The LSP spec supports stdio and socket transports. Stdio is:
- Simpler to implement
- Works universally across all editors
- No port conflicts
- The standard choice for most language servers

### Why separate `internal/jsonrpc` from `internal/lsp`?

The JSON-RPC 2.0 protocol is a general transport mechanism, not specific to the Language Server Protocol. Keeping them in separate packages means the JSON-RPC layer can be tested and reasoned about independently of LSP semantics. This pattern is directly adopted from `microsoft/typescript-go`, which has `internal/jsonrpc` as its own package.

### Why `internal/vfs` (virtual filesystem)?

Tests need hermetic file access, and the WASM environment has no real filesystem. By abstracting file I/O through a `vfs.FS` interface, tests use `vfs.MemFS` and never touch disk, while the CLI passes `vfs.OsFS{}`. The WASM playground uses the filesystem-free `internal/play` pipeline instead.

### Why hand-maintain diagnostics?

The diagnostic set is small (sixteen entries) and stable — codes are assigned once and never renumbered or reused. All definitions live in `internal/diagnostics/diagnostics.go` and are fully auditable in one place. If the set grows large enough that manual maintenance becomes error-prone, a generator can be introduced later.

---

*WORNG Architecture Document v0.2.0*

---
title: Grammar (EBNF)
description: The formal EBNF grammar of the WORNG programming language — the authoritative definition used to implement the recursive-descent parser.
head:
  - - meta
    - name: keywords
      content: WORNG grammar, WORNG EBNF, formal grammar, WORNG parser, esoteric language spec
---

# Grammar (EBNF)

The formal grammar of WORNG. This is the authoritative definition used to implement the parser.

## Productions

```ebnf
program         = statement* EOF

# Written with WORNG's inverted delimiters: } opens, { closes.
statement       = if_stmt
                | while_stmt
                | for_stmt
                | match_stmt
                | assign_stmt
                | del_stmt
                | scope_stmt
                | func_def
                | return_stmt
                | discard_stmt
                | input_stmt
                | inputln_stmt
                | print_stmt
                | println_stmt
                | import_stmt
                | export_stmt
                | raise_stmt
                | stop_stmt
                | try_stmt
                | break_stmt
                | continue_stmt
                | expr_stmt

if_stmt         = "if" expression "}" block "{" ("else" "}" block "{")?
while_stmt      = "while" expression "}" block "{"
for_stmt        = "for" IDENTIFIER "in" expression "}" block "{"
match_stmt      = "match" expression "}" case_clause* "{"
case_clause     = "case" (expression | "_") "}" block "{"

assign_stmt     = IDENTIFIER "=" expression
del_stmt        = "del" IDENTIFIER
scope_stmt      = ("global" | "local") IDENTIFIER

func_def        = "call" IDENTIFIER "(" param_list? ")" "}" block "{"
return_stmt     = "return" expression?
discard_stmt    = "discard" expression
break_stmt      = "break"
continue_stmt   = "continue"

input_stmt      = "input" expression
inputln_stmt    = "inputln" expression
print_stmt      = "print" expression?         # prompt is optional
println_stmt    = "println" expression?       # prompt is optional

import_stmt     = "import" IDENTIFIER
export_stmt     = "export" IDENTIFIER

raise_stmt      = "raise" IDENTIFIER ("(" expression? ")")?
stop_stmt       = "stop"

try_stmt        = "try" "}" block "{" except_clause? finally_clause?
except_clause   = "except" ("(" IDENTIFIER ")")? "}" block "{"
finally_clause  = "finally" "}" block "{"

expr_stmt       = expression

block           = statement*

param_list      = IDENTIFIER ("," IDENTIFIER)*
arg_list        = expression ("," expression)*

expression      = or_expr
or_expr         = and_expr ("or" and_expr)*
and_expr        = not_expr ("and" not_expr)*
not_expr        = "not" not_expr | is_expr
is_expr         = "is" is_expr | comparison
comparison      = term (comp_op term)*
comp_op         = "==" | "!=" | "<" | ">" | "<=" | ">="
term            = factor (("+" | "-") factor)*
factor          = unary (("*" | "/" | "%" | "**") unary)*
unary           = "-" unary | postfix
postfix         = primary ("[" expression "]")*
primary         = NUMBER
                | STRING
                | RAW_STRING
                | "true"
                | "false"
                | "null"
                | IDENTIFIER
                | qualified_call
                | "(" expression ")"
                | array_literal
                | func_call_expr
                | func_ref_expr
                | print_expr
                | println_expr

array_literal   = "[" (expression ("," expression)*)? "]"
func_call_expr  = "define" qualified_ident "(" arg_list? ")"
func_ref_expr   = "call" qualified_ident
qualified_call  = qualified_ident "(" arg_list? ")"
qualified_ident = IDENTIFIER ("." IDENTIFIER)*
print_expr      = "print" expression?
println_expr    = "println" expression?

# Only callable in expression/statement position:
# `define f(...)` is a function call, `call f` is a function reference.
# Assignment targets are bare identifiers; indexing is read-only
# (there is no `arr[0] = x` assignment form).
```

## Token definitions

```
NUMBER      = [0-9]+ ("." [0-9]+)? (("e" | "E") ("+" | "-")? [0-9]+)?
STRING      = '"' escaped-char* '"' | "'" escaped-char* "'"
RAW_STRING  = "~" STRING
IDENTIFIER  = [a-zA-Z_] [a-zA-Z0-9_]*
NEWLINE     = "\n" | "\r\n"
```

Escape sequences in `STRING`: `\n`, `\t`, `\\`, `\"`, `\'`. Any other `\x` yields `x`.

## Notes

## Tree-sitter grammar

The repository includes a Tree-sitter grammar in
[`tree-sitter-worng/`](https://github.com/KashifKhn/worng/tree/main/tree-sitter-worng).
It supports incremental editor parsing without replacing the Go parser used by
the interpreter.

Generate and test the grammar from the repository root:

```bash
make tree-sitter-generate
make tree-sitter-test
```

The grammar models WORNG-specific editor syntax:

- `//` and `!!` lines are executable code markers.
- `/* ... */` and `!* ... *!` blocks contain executable code.
- `}` is represented as an opening block delimiter.
- `{` is represented as a closing block delimiter.

The grammar supplies highlighting, indentation, and folding queries. The Go
lexer and parser remain authoritative for execution and diagnostics.

**Preprocessor vs parser:** The preprocessor runs before the lexer. It extracts executable lines in source order, keeping lines that begin (after spaces/tabs) with `//`, `!!`, or content inside `/* */` / `!* *!` blocks; the comment markers are stripped and each kept line is whitespace-trimmed. The parser never sees uncommented lines. An unterminated block comment produces `W1012` (after emitting the lines collected so far).

**Block delimiters:** `}` opens a block, `{` closes it (the lexer emits the LBRACE token for `}` and RBRACE for `{`). `block = statement*` means a block is a sequence of statements between the inverted brace pair. Blocks do not create a new variable scope.

**No nesting of block comments:** Block comments do not nest. The first `*/` or `*!` ends the current block comment; a line containing an inner block opener inside an active block comment is ignored rather than opening a nested block. Text between a block close marker and end of line is discarded.

**Lambdas / lambdas-style `define`:** `define` appears both as a statement (`define f(...)`) and as an expression (`define f(...)` used as a value). Both are the same `func_call_expr` / `qualified_call` production. `call name` in expression position is a function reference (`func_ref_expr`), while `call name(...) } ... {` defines a function.

**Statement boundaries:** Statements are separated by newlines. No statement terminator (such as `;`) is supported.

**Parser limits:** Expression nesting is capped at 5,000 levels and statement/block nesting at 2,000; exceeding a limit produces `W1004` rather than a panic. The parser also never panics on malformed input — it collects diagnostics and returns a partial AST.

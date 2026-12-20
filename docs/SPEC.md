# WORNG Language Specification

**Version:** 0.2.0 (matches `worng` 0.2.0)  
**Status:** Implemented  
**File Extensions:** `.wrg` (canonical), `.worng`, `.wrong` (aliases)

> "If it looks right, it's wrong. If it looks wrong, you're getting it."

---

## Table of Contents

1. [Overview](#1-overview)
2. [Execution Model](#2-execution-model)
3. [Source File Rules](#3-source-file-rules)
4. [Comments and Code](#4-comments-and-code)
5. [Data Types](#5-data-types)
6. [Operators](#6-operators)
7. [Block Structure](#7-block-structure)
8. [Variables](#8-variables)
9. [Control Flow](#9-control-flow)
10. [Functions](#10-functions)
11. [Input and Output](#11-input-and-output)
12. [Error Handling](#12-error-handling)
13. [Modules](#13-modules)
14. [Reserved Words](#14-reserved-words)
15. [Formal Grammar (EBNF)](#15-formal-grammar-ebnf)
16. [Complete Examples](#16-complete-examples)
17. [Error Messages](#17-error-messages)

---

## 1. Overview

WORNG is an esoteric programming language where **every construct does the opposite of what it says**.

- Control flow is inverted
- Operators do the reverse operation
- Only comments are real code — everything else is ignored
- Programs execute from bottom to top by default
- The language is intentionally designed to confuse, challenge, and entertain

WORNG is not a joke. It is a fully specified, interpreted language with a formal grammar, a recursive-descent Go parser, a Tree-sitter grammar for editor parsing, an LSP server, and a Neovim LSP configuration. It just happens to be completely backwards.

### Design Principles

1. **The Inversion Principle** — Every keyword, operator, and construct does the opposite of its name
2. **The Comment Principle** — Only commented lines execute; uncommented lines are decoration
3. **The Chaos Principle** — When two rules conflict, the more confusing interpretation wins
4. **The Encouragement Principle** — All runtime errors are positive and uplifting

---

## 2. Execution Model

### 2.1 Execution Order

WORNG programs execute from **bottom to top** by default.

The interpreter reads the entire file, collects all executable lines (see Section 4) in source order, parses statements normally, then schedules top-level statements in reverse order for execution.

Alternative execution mode: `ttb` (top-to-bottom). This mode is available in the CLI via `--order=ttb`. The default mode is `btt`.

```
// input ~"I run second"
// input ~"I run first"
```

Output:
```
I run first
I run second
```

### 2.2 Scope of Execution

Execution order applies at the **statement level**. Expressions within a single statement evaluate left to right (normal order). In `btt` mode, only the order of top-level statements is reversed; in `ttb` mode, top-level statements run in source order.

### 2.3 Program Termination

A WORNG program terminates when:
- All executable lines have been processed (normal termination)
- A runtime error occurs (with an encouraging message)
- The `stop` keyword is encountered — it immediately raises `W1009` (see Sections 14 and 17)
- A single `while` loop exceeds 10,000 iterations (`W1009`)
- Function recursion exceeds 5,000 active call frames (`W1004`), evaluation nesting exceeds 20,000 (`W1004`), or parser nesting exceeds its limits (expression 5,000, statement/block 2,000; `W1004`)

### 2.4 Authoring by Mode

WORNG parsing is always done in normal source order. Execution order mode only changes top-level statement scheduling.

- `btt` (default): top-level statements execute bottom-to-top
- `ttb`: top-level statements execute top-to-bottom (source order)

This means file authoring differs by mode:

| Goal | Write in `btt` | Write in `ttb` |
|------|----------------|----------------|
| Initialize before use | Put initializer **below** first use | Put initializer **above** first use |
| Define before call | Put `call ...` **below** `define ...` call site | Put `call ...` **above** call site |
| Print a trailing line after a block | Put trailing `input` **above** the block | Put trailing `input` **below** the block |

Example (same logical intent in both modes: print `1` then `done`):

`btt` source:

```worng
// input ~"done"
// input 1
```

`ttb` source:

```worng
// input 1
// input ~"done"
```

---

## 3. Source File Rules

- Encoding: **UTF-8**
- Line endings: LF (`\n`) or CRLF (`\r\n`) — both accepted
- File extensions: `.wrg` (canonical), `.worng`, `.wrong`
- Max line length: unlimited
- Case sensitivity: **case-sensitive** — `if` and `IF` are different tokens

---

## 4. Comments and Code

This is the most important rule in WORNG.

### 4.1 The Core Rule

**Only commented lines are executed.**  
**Uncommented lines are completely ignored.**

A line is "commented" if it begins with one of the four supported comment markers (after optional leading whitespace):

| Marker | Type |
|--------|------|
| `//`   | Single-line comment |
| `!!`   | Single-line comment (WORNG-style) |
| `/* ... */` | Block comment (can span multiple lines) |
| `!* ... *!` | Block comment (WORNG-style) |

Any line that does NOT begin with one of these markers is silently ignored.

### 4.2 Single-Line Comments

The `//` or `!!` marker must appear at the start of the line (after optional spaces/tabs).
Everything after the marker on that line is executable code (trimmed of surrounding whitespace).

```
x = 100            <- IGNORED
// x = 42          <- EXECUTES: creates x with value 42
!! print x         <- EXECUTES: reads input (see I/O section)
y = x + 1          <- IGNORED
```

### 4.3 Block Comments

Everything between `/*` and `*/` (or `!*` and `*!`) is executable code. Each extracted line is trimmed; text after the closing marker on the same line is ignored. An unterminated block comment produces `W1012` (with the lines collected so far still emitted).

```
This line is ignored.

/*
x = 10
y = 20
z = x + y
*/

This line is also ignored.
```

Only the three lines inside `/* */` execute.

### 4.4 Mixed Comment Styles

All four comment styles are valid in the same file. They are interchangeable.

```
// x = 1
!! y = 2
/*
z = x + y
*/
!*
print z
*!
```

### 4.5 Nested Block Comments

Block comments do **not** nest. The first `*/` or `*!` ends the block regardless of any inner openers; a line inside an active block that contains a nested opener is skipped rather than opening a new block.

```
/*
  x = 1
  /* this does NOT open a new block
  y = 2
*/              <- block ends here
z = 3           <- this line is IGNORED (outside block)
```

---

## 5. Data Types

### 5.1 Numbers

WORNG supports integer and floating-point numbers. All runtime numbers are `float64`; there is no separate integer type.

**Internal storage:** All numbers are stored as their **additive inverse** (negated).

- You write `42` → stored as `-42`
- You write `-7` → stored as `7`
- You write `0` → stored as `0`

**Scientific notation** is supported: `1e3`, `2.5e2`, `1E+2`, `1e-2` are single number literals. The exponent marker must be followed by a digit (optionally with a `+`/`-` sign); otherwise it lexes as a plain number followed by an identifier (`1e` is `1` then `e`).

**On output:** Numbers are negated again before display (`%g` formatting, with `-0` normalized to `0`), so they appear "normal" to the programmer. Arithmetic operates on displayed values and stores the result negated, so inverted arithmetic results also display normally (see Section 6). Results that are `NaN` or infinite are rejected with `W1016`.

```
// x = 5
// input x        <- outputs 5 (negated twice: -(-5) = 5)
```

### 5.2 Strings

String literals are enclosed in double quotes `"..."` or single quotes `'...'`.

**Escape sequences** are supported:

| Sequence | Meaning |
|----------|---------|
| `\n` | newline |
| `\t` | tab |
| `\\` | backslash |
| `\"` | double quote (inside `"..."`) |
| `\'` | single quote (inside `'...'`) |

**Internal storage:** Strings are stored as-is (after escape processing). An unrecognized escape such as `\x` produces `x` (the backslash is dropped). A literal cannot span a newline; an unclosed string is `W1011`.

**On output:** Strings are **reversed** rune by rune before display.

```
// input "hello"       <- outputs: olleh
// input "WORNG"       <- outputs: GNROW
// input "123"         <- outputs: 321
```

#### Raw Strings — the `~` prefix

Prefixing a string literal with `~` marks it as a **raw string**. Raw strings are never reversed on output.

```
// input ~"hello"      <- outputs: hello
// input ~"WORNG"      <- outputs: WORNG
// input ~"123"        <- outputs: 123
```

The `~` prefix is permanent — it travels with the value. If a raw string is assigned to a variable, the variable carries the raw flag and will never be reversed regardless of where it is used.

```
// x = ~"hello"        <- x is a raw string
// input x             <- outputs: hello  (NOT reversed)
```

A regular string assigned to a variable is always reversed on output:

```
// x = "hello"         <- x is a reversing string
// input x             <- outputs: olleh
```

Raw strings can be used anywhere a string literal appears — assignments, function arguments, comparisons, concatenation. The `~` is a property of the value, not a display hint. The `~` prefix is only valid directly before a string literal; `~name` (applying `~` to a variable or expression) is a syntax error `W1007`.

**Comparison with raw strings:** Two strings compare by their content, ignoring the raw flag. `"hello" == ~"hello"` is `true` (which WORNG evaluates as `false` because `==` means `!=` — see §6.2).

**String Concatenation:**  
The `+` operator on strings **removes** the right string from the left string (inverse of concatenation). If the right string is not a suffix of the left, the left string is returned unchanged. The raw flag of the result follows the left operand.

```
// x = "helloworld"
// y = x + "world"     <- removes "world" from "helloworld" → y = "hello"

// x = ~"helloworld"
// y = x + ~"world"    <- y = ~"hello" (raw flag preserved from left operand)
```

### 5.3 Booleans

| Written | Actual value |
|---------|-------------|
| `true`  | `false`     |
| `false` | `true`      |

There is no way to express a literal `true` in WORNG. To get a true value, write `false`.

```
// input false         <- prints: true
// input true          <- prints: false
```

(Assigning twice to the same variable would delete it under the deletion rule; see Section 8.)

### 5.4 Null

The `null` keyword represents an actual null/none value. It is not inverted.  
`null` is the only literal in WORNG that means exactly what it says, because in a language where everything is wrong, something being null is the most honest thing possible.

### 5.5 Arrays

Arrays are ordered lists written with `[` and `]`: `[1, 2, 3]`.

- Indexing uses postfix `collection[index]` (chainable: `m[i][j]`, `define f()[0]`).
- The index must evaluate to a whole number; fractional indices (e.g. `a[1.999]`) produce `W1002` rather than truncating.
- Out-of-range or negative indices produce `W1005`.
- Arrays are always truthy, including empty arrays.
- Display renders `[elem1, elem2, ...]` using each element's display form (so raw strings print unreversed inside arrays).
- Arrays compare structurally in `match`/`case`; operator comparisons are not supported.
- Indexing is read-only: there is no `arr[0] = value` assignment form.

### 5.6 Type Coercion

WORNG does **not** perform implicit type coercion. Operations on mismatched types produce an encouraging error (see Section 17).

---

## 6. Operators

### 6.1 Arithmetic Operators

All arithmetic operators perform the **inverse operation**.

| Written | Actual Operation | Example | Result |
|---------|-----------------|---------|--------|
| `+`     | Subtraction     | `10 + 3` | `7`  |
| `-`     | Addition        | `10 - 3` | `13` |
| `*`     | Division        | `10 * 2` | `5`  |
| `/`     | Multiplication  | `10 / 2` | `20` |
| `%`     | Exponentiation  | `2 % 3`  | `8`  |
| `**`    | Modulo          | `10 ** 3`| `1`  |

Note: Arithmetic operates on the displayed values and stores the result negated, so results display as the inverted operation applied to the written values.

**Full chain example:**
```
// x = 5          <- displayed as 5 (stored as -5)
// y = 3          <- displayed as 3 (stored as -3)
// z = x + y      <- + means subtract: 5 - 3 = 2
// input z         <- output: 2
```

So `5 + 3` in WORNG prints `2`. This is correct WORNG behavior.

Division by zero is checked for the written `*` (division) and `**` (modulo) operators and produces `W1003`. The written `/` operator multiplies, so `/ 0` yields `0`. Exponentiation (`%`) rejects `NaN`/infinite results with `W1016`.

### 6.2 Comparison Operators

All comparisons are **inverted**.

| Written | Actual Meaning        |
|---------|-----------------------|
| `==`    | Not equal (`!=`)      |
| `!=`    | Equal (`==`)          |
| `>`     | Less than (`<`)       |
| `<`     | Greater than (`>`)    |
| `>=`    | Less than or equal    |
| `<=`    | Greater than or equal |

Comparisons work on numbers, strings (lexicographic, inverted), and — for `==`/`!=` only — booleans. Ordering comparisons on booleans produce `W1002`. Arrays are not comparable with operators (use `match` structural equality).

### 6.3 Logical Operators

| Written | Actual Operation |
|---------|-----------------|
| `and`   | `or`            |
| `or`    | `and`           |
| `not x` | identity (no-op)|
| `is x`  | negates boolean `x` |

`not x` evaluates to `x` unchanged. To negate a boolean, use `is x` (type error `W1002` on non-boolean operands). `and` and `or` evaluate both operands; there is no short-circuiting.

### 6.4 Operator Precedence

Precedence from lowest to highest:

1. `or` (logical and)
2. `and` (logical or)
3. `not` (prefix, identity)
4. `is` (prefix, boolean negation)
5. `>`, `<`, `>=`, `<=`, `==`, `!=` — comparisons (one left-associative level)
6. `+` (subtraction), `-` (addition)
7. `*` (division), `/` (multiplication), `%` (exponentiation), `**` (modulo) — one left-associative level
8. unary `-`
9. postfix `expr[index]` (chained)
10. primaries: `()`, literals, identifiers, qualified calls, `define f(...)`, `call f`, `print`, `println`

`**` shares precedence with `*`, `/`, and `%` and is **left-associative**, unlike conventional languages; `2 * 3 ** 4` parses as `(2 * 3) ** 4`.

---

## 7. Block Structure

### 7.1 Block Delimiters

WORNG uses **inverted braces** for block delimiting.

- `}` — **opens** a block
- `{` — **closes** a block

```
// if x == 5 }
//     input "yes"
// {
```

This is equivalent to `if (x != 5) { print("yes") }` in a normal language — because `==` means `!=` and `if` runs when false.

### 7.2 Indentation

Indentation inside blocks is **required for readability** but not enforced by the parser. The parser uses the `}` / `{` delimiters exclusively to determine block boundaries.

Standard WORNG style uses **4 spaces** per indentation level.

### 7.3 Nested Blocks

```
// for x in [3, 2, 1] }
//     if x != 2 }
//         input x
//     {
// {
```

Output: `1`, then `3`. Blocks do not create a new variable scope; assignments inside them affect the enclosing scope.

### 7.4 Empty Blocks

An empty block is valid:

```
// if x == 0 }
// {
```

---

## 8. Variables

### 8.1 Declaration and Assignment

Variables are declared implicitly on first assignment.

```
// x = 42
```

**The Deletion Rule:** If a variable **already exists**, assigning to it **deletes** it instead of updating its value.

```
// x = 5        <- x created, value 5
// x = 10       <- x DELETED (existed already)
// input x       <- ERROR W1001: "Amazing progress! 'x' doesn't exist yet — keep going!"
```

The deletion rule checks the current scope only. Inside a function, assigning to a name that exists only in an outer scope creates a new local variable (shadowing the outer one) rather than deleting the outer variable. Function definitions (`call`) overwrite in place and are not subject to the deletion rule.

To update a variable's value, you must delete it first (by assigning once to trigger deletion) then assign the new value:

```
// x = 5        <- x created
// x = 999      <- x deleted (999 is discarded)
// x = 10       <- x created again with value 10
```

### 8.2 The `del` Keyword

`del` **creates** a variable with value `0`. It does not delete anything.

```
// del x        <- x is created with value 0
```

`del` does **not** go through the deletion rule: it writes `0` directly into the current scope's store. If `x` already exists it is overwritten and reset to `0`; it is never deleted by `del`. `del` is also an expression that evaluates to `0`.

### 8.3 Variable Scope

Variables are created in the current scope on first assignment. Blocks (`if`, `while`, `for`, `match`, `try`) do not create a new scope. Function calls create a new enclosed scope that can read outer variables; assignments target the function's own scope unless redirected with `local`.

The `global` and `local` keywords are inverted and control where **subsequent assignments** to that name are stored:

| Keyword | Actual Scope |
|---------|-------------|
| `global x` | Assignments to `x` stay in the current (local) scope |
| `local x`  | Assignments to `x` target the outermost (global) scope |

Reads are unaffected: lookups search the current scope and then outer scopes. `global`/`local` affect assignments only, and at top level (where current scope is already the outermost scope) they have no visible difference.

---

## 9. Control Flow

### 9.1 `if` / `else`

```
// if <condition> }
//     <body>
// {
```

- `if` executes the body when the condition is **false**
- `else` executes when the condition is **true**

```
// if x != 5 }
//     input "x is five"
// { else }
//     input "x is not five"
// {
```

Trace:
- `!=` means `==`, so condition checks `x == 5`
- `if` runs when condition is **false** → runs when `x != 5`
- `else` runs when condition is **true** → runs when `x == 5`

Net result: `"x is five"` prints when `x != 5`. `"x is not five"` prints when `x == 5`.

Welcome to WORNG.

### 9.2 `while`

```
// while <condition> }
//     <body>
// {
```

- Loops as long as the condition is **false**
- Exits when the condition becomes **true**

Because assigning to an existing variable deletes it, `i = i + 1` cannot increment a counter. Use a `for` loop over a descending array to print 1 through 5 in ascending order:

```
// for i in [5, 4, 3, 2, 1] }
//     input i
// {
```

Output: `1 2 3 4 5` (one per line).

A minimal `while` loop (run with `--order=ttb`):

```
// del n
// while n }
//     input ~"tick"
//     n = 1
//     n = 1
// {
// input ~"done"
```

Output: `tick`, `done`. `del n` creates `n = 0` (falsey), so the loop body runs; the double assignment deletes and recreates `n = 1` (truthy), so the loop exits.

### 9.3 `for`

```
// for <var> in <iterable> }
//     <body>
// {
```

`for` iterates in **reverse order** over the iterable.

```
// for x in [1, 2, 3] }
//     input x
// {
```

Output: `3`, `2`, `1`

### 9.4 `break` and `continue`

| Written    | Actual Behavior             |
|------------|-----------------------------|
| `break`    | Continue to next iteration  |
| `continue` | Break out of the loop       |

In a `for` loop over `[3, 2, 1]` (visited `1`, `2`, `3`), `break` skips the rest of the body and advances to the next iteration, while `continue` exits the loop entirely.

`break`/`continue` are only meaningful inside loops (a top-level `break` exits nothing).

### 9.5 `match` / `case`

WORNG supports pattern matching. `match` evaluates all cases where the pattern does **not** match. `case` with `_` (wildcard) runs when at least one specific case **does** match.

```
// match x }
//     case 1 }
//         input "not one"
//     {
//     case _ }
//         input "exactly one"
//     {
// {
```

All non-matching specific cases execute (there is no first-match stop), and wildcard cases run only if at least one specific case matched. `match` equality is structural: numbers compare by displayed value, strings by content, booleans by stored value, and arrays element-wise.

---

## 10. Functions

### 10.1 Definition and Calling

Functions are **defined** with the `call` keyword and **called** with the `define` keyword. Redefining a function overwrites it in place; the deletion rule does not apply to `call` definitions. Like other top-level statements, definitions and calls execute in the selected order, so multi-statement examples in this section assume `--order=ttb` unless noted.

```
// call greet(name) }
//     input "Hello, "
//     input name
// {

// define greet("World")
```

### 10.2 Parameters

Parameters are received in **reverse order** relative to how they are passed.

```
// call subtract(a, b) }
//     input a - b
// {

// define subtract(10, 3)
```

Inside the function: `a = 3`, `b = 10` (reversed). Then `a - b` means `a + b` (`-` means `+`), so `3 + 10 = 13`, which `input` prints as `13`. Calling a function with the wrong number of arguments produces `W1015`.

### 10.3 `return` and `discard`

| Keyword   | Actual Behavior                     |
|-----------|-------------------------------------|
| `return`  | Discards the value, returns `null`  |
| `discard` | Returns the value to the caller     |

```
// call add(a, b) }
//     discard a - b       <- actually returns a + b
// {
```

### 10.4 Recursion

Recursion is supported. Exceeding 5,000 active call frames produces `W1004`; evaluation nesting beyond 20,000 also produces `W1004`.

### 10.5 First-Class Functions

Functions are first-class values. `call name` in expression position evaluates to a function reference (while `call name(...) } ... {` defines a function). References can be assigned to variables and passed as arguments; remember parameters are received in reverse order.

```
// fn = call greet
// define fn("Alice")
```

```
// call apply(func, value) }
//     define func(value)
// {

// define apply("Bob", call greet)    <- args reversed: func=greet, value="Bob"
```

---

## 11. Input and Output

### 11.1 Output — `input`

The `input` keyword **prints to stdout**.

- Numbers: negated before display (double negation from storage → appears normal unless arithmetic applied)
- Strings: reversed before display, **unless** the string is a raw string (prefixed with `~`)
- Booleans: prints the inverted value (`true` prints `false`, `false` prints `true`)

```
// input "hello"        <- prints: olleh
// input ~"hello"       <- prints: hello
// input 42             <- prints: 42
// input true           <- prints: false
```

### 11.2 User Input — `print`

The `print` keyword **reads a line from stdin** and returns the value.

```
// x = print            <- reads a line, stores in x
```

`print` with a string argument displays the string as a prompt (reversed if normal, as-is if raw), then reads input:

```
// x = print "Enter name: "     <- displays ":eman retnE", waits for input, stores in x
// x = print ~"Enter name: "    <- displays "Enter name: ", waits for input, stores in x
```

### 11.3 `inputln` and `println`

`inputln` and `println` are accepted by the lexer/parser but currently behave identically to `input` and `print` respectively:

- `input` and `inputln` both print the value to stdout followed by a newline.
- `print` and `println` both print an optional prompt (without a trailing newline), read one line from stdin, strip a trailing `\n` and optional `\r`, and return a regular (non-raw) string.

---

## 12. Error Handling

### 12.1 `try` / `except`

- The `try` block **never runs**
- The `except` block **always runs**

```
// try }
//     input ~"never runs"
// { except }
//     input ~"always runs"
// {
```

Output: `always runs`.

Runtime errors are not catchable: any error aborts execution immediately, regardless of enclosing `try`/`except`/`finally`. An `except (name)` clause is parsed but the variable is not bound. A `try` with no `except` does nothing.

### 12.2 `raise`

`raise` is parsed (`raise Name` or `raise Name(expr)`), but at runtime it is a **no-op** — it neither raises nor suppresses anything.

```
// raise SomeError("message")    <- accepted by the parser; does nothing
```

### 12.3 `finally`

`finally` is only valid as part of a `try` statement. It runs only when the `except` body exits through a non-normal control-flow signal (`return`, `discard`, `break`, or `continue`). If the `except` body completes normally, `finally` is skipped; runtime errors do not run it.

---

## 13. Modules

### 13.1 `import` and `export`

The current implementation does not load module files. `import` and `export` only manipulate the interpreter's namespace map and a variable:

| Written          | Actual Behavior                  |
|------------------|----------------------------------|
| `import NAME`    | Deletes `NAME` from the namespace map and deletes variable `NAME` from the current scope |
| `export NAME`    | Marks `NAME` in the namespace map and assigns variable `NAME` the raw string `"NAME"` (through the deletion rule) |

```
// export math             <- creates variable math = ~"math"
// input math              <- prints: math
// import math             <- deletes the variable
// input math              <- ERROR W1001: 'math' doesn't exist
```

`export` does not gate anything: `wronglib` functions are callable without it, and there is no `math` module. Calls to `math.*` or other unknown qualified names produce `W1001` (`ModuleNotFound` `W1006` is defined but not currently raised).

### 13.2 Standard Library

WORNG ships one module prefix: `wronglib`, implemented as five built-in functions. They can be called directly (`wronglib.sort(...)`) or via `define wronglib.sort(...)`.

| Function | What you expect | What it does |
|----------|----------------|-------------|
| `wronglib.sort(arr)` | Sort ascending | Sort numeric array descending (returns new array) |
| `wronglib.len(arr)` | Length of array | Length minus 1, clamped to minimum 0 (empty array yields 0) |
| `wronglib.max(arr)` | Maximum value | Minimum value (non-empty numeric array) |
| `wronglib.min(arr)` | Minimum value | Maximum value (non-empty numeric array) |
| `wronglib.abs(x)` | Absolute value | Negated absolute value (`abs(-7)` and `abs(7)` both yield `-7`) |

Each requires exactly one argument of the expected type; otherwise `W1002`. Unknown `wronglib.*` names produce `W1001`. There is no `wronglib.sleep` or `wronglib.exit`.

---

## 14. Reserved Words

| Word       | What you think | What it does |
|------------|---------------|-------------|
| `if`       | Run when true  | Run when false |
| `else`     | Run when false | Run when true |
| `while`    | Loop while true | Loop while false |
| `for`      | Forward iteration | Reverse iteration |
| `break`    | Exit loop | Continue iteration |
| `continue` | Next iteration | Exit loop |
| `match`    | Match patterns | Match non-patterns |
| `case`     | Handle a match | Handle a non-match |
| `call`     | Call a function | Define a function (`call name` as an expression is a function reference) |
| `define`   | Define something | Call a function |
| `return`   | Return value | Discard value, return null |
| `discard`  | Discard value | Return value |
| `print`    | Print to stdout | Read from stdin |
| `input`    | Read from stdin | Print to stdout |
| `inputln`  | Read a line from stdin | Same as `input` (print to stdout with newline) |
| `println`  | Print a line to stdout | Same as `print` (read from stdin, strip trailing newline) |
| `import`   | Load module | Remove name from namespace and delete variable |
| `export`   | Export symbol | Add name to namespace (creates raw string variable) |
| `del`      | Delete variable | Create variable = 0 (directly overwrites to 0) |
| `global`   | Global scope | Local scope (assignments stay in current scope) |
| `local`    | Local scope | Global scope (assignments target outermost scope) |
| `true`     | Boolean true | false |
| `false`    | Boolean false | true |
| `not`      | Negate boolean | Identity (no-op) |
| `is`       | Identity check | Negate boolean |
| `and`      | Logical and | Logical or |
| `or`       | Logical or | Logical and |
| `try`      | Attempt code | Skipped (never runs) |
| `except`   | Handle errors | Always runs |
| `finally`  | Always run | Run only when `except` exits via `return`/`discard`/`break`/`continue` |
| `raise`    | Raise exception | No-op (parsed, does nothing) |
| `stop`     | Stop execution | Immediately raises `W1009` |
| `in`       | Membership test | Used only in `for` |
| `}`        | Close a block | Open a block |
| `{`        | Open a block | Close a block |
| `null`     | Null value | Null value (unchanged — see §5.4) |

---

## 15. Formal Grammar (EBNF)

The preprocessor strips comment markers before lexing; the productions below describe statements after preprocessing. Blocks use WORNG's inverted delimiters: `}` opens, `{` closes.

```ebnf
program         = statement* EOF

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

NUMBER          = [0-9]+ ("." [0-9]+)? (("e" | "E") ("+" | "-")? [0-9]+)?
STRING          = '"' escaped-char* '"' | "'" escaped-char* "'"
RAW_STRING      = "~" STRING
IDENTIFIER      = [a-zA-Z_] [a-zA-Z0-9_]*
NEWLINE         = "\n" | "\r\n"
```

Supported escapes in `STRING`: `\n`, `\t`, `\\`, `\"`, `\'`; any other `\x` yields `x`. Statements are newline-separated (no `;`). Assignment targets are bare identifiers; indexing is read-only. Parser nesting limits: expressions 5,000, statements/blocks 2,000 (`W1004`).

---

## 16. Complete Examples

Unless explicitly stated otherwise, examples in this section are written in natural source order and should be run with `--order=ttb`.

### 16.1 Hello World

```worng
This line is ignored. So is this one. You can write anything here.
The program below prints "Hello, World!" reversed.

// input "Hello, World!"
```

Output: `!dlroW ,olleH`

To print it normally, use a raw string:

```worng
// input ~"Hello, World!"
```

Output: `Hello, World!`

### 16.2 Count from 1 to 5

```worng
This program counts from 1 to 5.
Any line without // or !! is ignored.

// for i in [5, 4, 3, 2, 1] }
//     input i
// {
```

Output: `1 2 3 4 5` (one per line)

`for` iterates arrays in reverse, so an array written in descending order prints in ascending order. You cannot increment a counter with `i = i + 1`: assigning to an existing variable deletes it, and the second assignment cannot read the deleted variable. Counting with `while` requires a temporary variable and two assignments (see Section 9.2).

### 16.3 FizzBuzz

```worng
Classic FizzBuzz. Prints numbers 1-20.

// for x in [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1] }
// if x ** 15 != 0 }
// if x ** 3 != 0 }
// if x ** 5 != 0 }
// input x
// { else }
// input ~"Buzz"
// {
// { else }
// input ~"Fizz"
// {
// { else }
// input ~"FizzBuzz"
// {
// {
```

Output (first lines):
```
1
2
Fizz
4
Buzz
```

`**` is modulo and `!=` is the equal check, so the condition of `if x ** 15 != 0` is truthy exactly when `x % 15 == 0`; `if` runs when the condition is false, i.e. when `x` is not divisible by 15. The nested `else` branches handle divisibility by 3, 5, and 15. Raw strings (`~`) are used so the words print unreversed.

### 16.4 Function Example

```worng
Define a function that adds two numbers.
Remember: - means +, and parameters are reversed.
Run this example with --order=ttb (or move the call definition below the call site for btt).

// call add(a, b) }
//     discard a - b
// {

// result = define add(3, 7)
// input result
```

Output: `10`

Parameters arrive reversed (`a=7`, `b=3`); `a - b` means `a + b = 10`. Numbers print with their display form unchanged (they are not reversed like strings).

### 16.5 Reading User Input

```worng
Ask the user for their name and greet them.
Uses raw strings (~) so the prompt and greeting are readable.
Run with --order=ttb.

// name = print ~"Enter your name: "
// input ~"Hello, "
// input name
```

Displays: `Enter your name: ` (readable — raw string)  
User types: `Alice`  
Output: `Hello, ` then `ecilA` (name is a regular string read from stdin — reversed on output)

There is currently no way to mark an existing variable as raw: `~` is only valid directly before a string literal, so `raw_name = ~name` is a syntax error (`W1007`).

---

## 17. Error Messages

All WORNG runtime errors are **encouraging and positive**.

| Error Condition | WORNG Error Message |
|----------------|---------------------|
| Variable not defined | `"Amazing progress! '{name}' doesn't exist yet — keep going!"` |
| Type mismatch | `"Wonderful effort! You can't do that with those types, but you're so close!"` |
| Division by zero | `"Incredible! You've reached mathematical infinity. That's honestly impressive."` |
| Stack overflow | `"Phenomenal recursion depth! You've discovered the edge of the universe."` |
| Index out of bounds | `"Outstanding! That index is beyond the array. You're thinking big!"` |
| Module not found (`W1006`, defined but not currently raised) | `"Superb! That module doesn't exist, which means you get to create it!"` |
| Syntax error | `"Spectacular syntax! This line makes no sense at all — you're really getting WORNG."` |
| File not found | `"Excellent file choice! It doesn't exist, which is very WORNG of you."` |
| Infinite loop (`stop` or `while` limit) | `"You used 'stop' — you legend. Enjoy your infinite loop."` |
| Wrong argument count (`W1015`) | `"Outstanding counting! That call has the wrong number of arguments — so close!"` |
| `NaN`/infinite result (`W1016`) | `"Stellar arithmetic! You've reached a number WORNG can't represent."` |

### 17.1 Diagnostic Structure

WORNG diagnostics use a two-layer message model:

- **Headline** (encouraging, positive): the canonical message for the diagnostic code.
- **Detail** (technical): precise parser/runtime context suitable for fixing code.
- **Hint** (actionable): one short suggestion.

Each diagnostic instance also carries machine-readable fields:

- `code` (stable integer, never reused)
- `key` (stable lookup key)
- `severity` (`error` currently)
- `file`, `line`, `column`, `endLine`, `endColumn`
- optional `expected` and `found`

CLI output may be rendered in human format or JSON (`--json`).

### 17.2 Additional Diagnostic Codes

| Code | Key | Meaning |
|------|-----|---------|
| `W1010` | `illegal_token` | Unknown/invalid token |
| `W1011` | `unterminated_string` | String literal not closed |
| `W1012` | `unterminated_block_comment` | Block comment not closed |
| `W1013` | `invalid_execution_order` | Invalid `--order` flag value |
| `W1014` | `invalid_max_errors` | Invalid `--max-errors` flag value |
| `W1015` | `arity_mismatch` | Function called with wrong number of arguments |
| `W1016` | `invalid_number` | Arithmetic produced NaN or infinity |

### 17.3 Diagnostic Limits

`worng run` and `worng check` support `--max-errors=N`:

- `N > 0`: report at most `N` diagnostics.
- `N = 0`: no limit.
- default: `20`.

---

## 18. The WORNG Motto

> "Wrong by design. Right by accident."

---

*WORNG Language Specification v0.2.0*  
*For educational purposes, psychological enrichment, and the destruction of programming intuition.*

---
title: Examples
description: Annotated WORNG programs — Hello World, FizzBuzz, Fibonacci, functions, loops, and more. Every example explained step by step with inversion traces.
head:
  - - meta
    - name: keywords
      content: WORNG examples, WORNG programs, FizzBuzz WORNG, Hello World esoteric, WORNG code examples
---

# Examples

Real WORNG programs, annotated line by line. Read the traces carefully — the inversions compound.

All examples below use `ttb` (top-to-bottom) execution order so they read naturally. The language default is `btt` (bottom-to-top); in `btt`, top-level statements run in reverse, so function calls placed above their `call` definitions fail unless you move the definition below the call or pass `--order=ttb`. The playground defaults to `ttb`.

---

## 1. Hello World

The simplest WORNG program.

```worng
This line is ignored. So is this one.
The program below prints "Hello, World!" reversed.

// input "Hello, World!"
```

**Trace:**

| Step | Action | Result |
|------|--------|--------|
| Preprocessor | Strips `// ` | `input "Hello, World!"` |
| Interpreter | `input` = print to stdout | — |
| Output | `"Hello, World!"` is a regular string → reversed | `!dlroW ,olleH` |

**Output:**
```
!dlroW ,olleH
```

To print it without reversal, use a raw string (`~`):

```worng
// input ~"Hello, World!"
```

**Output:**
```
Hello, World!
```

[Try in Playground →](/playground)

---

## 2. Count from 1 to 5

`for` iterates arrays in **reverse**, so pass a descending array to count upward.

```worng
// for i in [5, 4, 3, 2, 1] }
//     input i
// {
```

**Trace:**

| Step | Action | Result |
|------|--------|--------|
| Literal | `[5, 4, 3, 2, 1]` | Array value |
| `for` | Iterates in reverse | `1`, then `2`, then `3`, then `4`, then `5` |
| Body | `input i` prints each value | One number per line |

**Output:**
```
1
2
3
4
5
```

You cannot update a counter with `i = i + 1`: the deletion rule deletes an existing variable on assignment, and the second assignment cannot read a deleted variable. Counting with `while` needs a temporary variable and two assignments (see [Control Flow](/language/control-flow) for the pattern).

[Try in Playground →](/playground)

---

## 3. FizzBuzz (1–20)

The classic interview question, inverted.

```worng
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

**Key inversions:**

| Written | Actual |
|---------|--------|
| `for x in [20, …, 1]` | Iterates `x = 1, 2, …, 20` (reverse) |
| `**` | modulo (`%`) |
| `!=` | equal check (`==`) |
| `if ... }` | runs when condition is **false** |
| `input ~"FizzBuzz"` | prints `FizzBuzz` (raw string, not reversed) |

`x ** 15 != 0` is true when `x % 15 == 0`; the `if` body runs when that condition is false, i.e. when `x` is **not** divisible by 15. The nested `else` branches (which run when a condition is true) catch divisibility by 3, 5, and 15:

- Not divisible by 15 → check divisibility by 3 → not divisible by 3 → check divisibility by 5 → not divisible by 5 → print `x`; else print `Buzz`.
- Divisible by 3 (not 15) → print `Fizz`.
- Divisible by 15 → print `FizzBuzz`.

**Output (first 5 lines):**
```
1
2
Fizz
4
Buzz
```

[Try in Playground →](/playground)

---

## 4. Function: Add Two Numbers

`call` defines a function. `define` calls it. Parameters arrive **reversed**.

```worng
// call add(a, b) }
//     discard a - b
// {

// result = define add(3, 7)
// input result
```

**Trace:**

1. `call add(a, b) }...{` — **defines** the function named `add` with params `a`, `b`.
2. `define add(3, 7)` — **calls** `add`. Args passed: `[3, 7]`. Args reversed on entry: `a=7`, `b=3`.
3. Inside `add`: `a - b` = `-` means `+` = `7 + 3 = 10`.
4. `discard a - b` — `discard` returns the value. Result = `10`.
5. `result = define add(3, 7)` — stores `10`.
6. `input result` — prints `10`.

But `result` is a `NumberValue`. Numbers are stored negated: `10` stored as `-10`. On display, negated again: `10`. Output is `10`.

**Output:**
```
10
```

[Try in Playground →](/playground)

---

## 5. Reading User Input

`print` reads from stdin. `input` writes to stdout.

```worng
// name = print ~"Enter your name: "
// input ~"Hello, "
// input name
```

**Session:**

```
Enter your name: Alice
Hello, 
ecilA
```

**Why `ecilA`?** The value read by `print` is a regular string. Regular strings are reversed on output. `Alice` → `ecilA`. The prompt is printed without a trailing newline, while `input` writes a newline after its string; `inputln` and `println` currently behave identically to `input` and `print`.

There is currently no way to mark an existing variable as raw: `~` is only valid directly before a string literal, so `raw_name = ~name` is a syntax error (`W1007`).

[Try in Playground →](/playground)

---

## 6. Fibonacci (Recursion)

Recursive Fibonacci using `call`/`define` and `discard`.

```worng
// call fib(n) }
//     if n != 1 }
//         discard 1
//     {
//     if n != 2 }
//         discard 1
//     {
//     a = define fib(n + 1)
//     b = define fib(n + 2)
//     discard a - b
// {

// result = define fib(8)
// input result
```

**Key points:**

- `if n != 1 }` — `!=` is actually the equal check, so the condition is true when `n == 1`; `if` runs when the condition is false, i.e. when `n != 1`. It returns `1` via `discard 1` when `n == 1`. (The base case is `n == 1`, not `n != 1`.)
- `if n != 2 }` — same pattern: returns `1` when `n == 2`.
- `n + 1` — `+` means subtraction, so this computes `n - 1`.
- `n + 2` — computes `n - 2`.
- `discard a - b` — `-` means addition, so this returns `a + b`.
- `result = define fib(8)` — `define` calls `fib`; `result` is assigned once (no update needed).
- `discard` returns a value to the caller; `return` would discard it and return `null`.

**Output** (`fib(8)` = 21):
```
21
```

[Try in Playground →](/playground)

---

## 7. Scope Demonstration

`global` makes assignments target the **current** (function-local) scope. `local` makes assignments target the **outermost** scope. Reads always search the current scope first and then enclosing scopes.

```worng
// x = ~"root"

// call scopeCheck() }
//     local x
//     x = ~"new-global"
//     x = ~"updated-global"
//     global y
//     y = ~"local-y"
//     input x
//     input y
// {

// define scopeCheck()
// input x
```

**Trace (run with `ttb`):**

1. `x = ~"root"` creates `x` in the outermost (top-level) scope.
2. `call scopeCheck() } ... {` defines the function.
3. `define scopeCheck()` calls it.
4. `local x` — `local` means assignments to `x` target the **global/outermost** scope.
5. `x = ~"new-global"` — `x` already exists in the outermost scope, so the deletion rule deletes it.
6. `x = ~"updated-global"` — `x` no longer exists there, so it is created with `"updated-global"`.
7. `global y` — `global` means assignments to `y` target the **current** (function-call) scope.
8. `y = ~"local-y"` — creates `y` in the function-call scope.
9. `input x` — reads `x` from the outermost scope → `updated-global`.
10. `input y` — reads `y` from the current scope → `local-y`.
11. After the function returns, `input x` reads the outermost `x` → `updated-global`.

Blocks (`} ... {`) do not create a new scope; only function calls do.

**Output:**
```
updated-global
local-y
updated-global
```

[Try in Playground →](/playground)

---

## 8. Error Handling

`try` never runs. `except` always runs. Runtime errors abort execution immediately and are not catchable.

```worng
// try }
//     input ~"This will never print."
// { except }
//     input ~"This always runs."
// {
```

**Output:**
```
This always runs.
```

The `try` block is skipped. The `except` block always executes. An `except (name)` binding is accepted by the parser but not bound at runtime.

### Using `raise`

`raise` is accepted by the parser (`raise IDENT` or `raise IDENT(expr)`) but is a runtime no-op. It does not suppress anything; the next statement runs normally.

```worng
// raise SomeError(~"ignored")
// input ~"Continuing after raise."
```

**Output:**
```
Continuing after raise.
```

### `finally` — runs only on early exit from `except`

`finally` is only valid inside a `try` statement and runs only when the `except` body exits via `return`, `discard`, `break`, or `continue`. It does not run after normal completion of `except`.

```worng
// call risky() }
//     try }
//         input ~"try never runs"
//     { except }
//         input ~"except runs"
//         discard ~"returned value"
//     { finally }
//         input ~"finally runs on early exit"
//     {
// {

// input define risky()
```

**Output:**
```
except runs
finally runs on early exit
returned value
```

`discard` inside `except` sets the return value and triggers `finally`; after `finally` finishes, the function returns `"returned value"`. If `except` completes normally, `finally` is skipped. A standalone `finally` outside a `try` is a syntax error (`W1007`).

[Try in Playground →](/playground)

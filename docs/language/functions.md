---
title: Functions
description: In WORNG, call defines a function and define calls it. return discards the value, discard returns it. Arguments arrive in reverse order. Complete function reference.
head:
  - - meta
    - name: keywords
      content: WORNG functions, call define inverted, WORNG return discard, function arguments reversed, esolang functions
---

# Functions

## Definition and calling

Functions are **defined** with the `call` keyword and **called** with the `define` keyword. Redefining an existing function overwrites it in place; the variable deletion rule does not apply to `call` definitions.

Examples on this page with multiple top-level statements assume `--order=ttb`. Under the default `btt` order, put the `call` definition below the statement that calls it.

```worng
// call greet(name) }
//     input ~"Hello, "
//     input name
// {

// define greet(~"World")
```

Compare with a conventional language:

| Conventional | WORNG | What it does |
|-------------|-------|-------------|
| `def greet(name):` | `call greet(name) }` | **Defines** the function |
| `greet("World")` | `define greet(~"World")` | **Calls** the function |

## Parameters

Parameters are received in **reverse order** relative to the call site.

```worng
// call subtract(a, b) }
//     discard a - b
// {

// define subtract(10, 3)
```

Inside the function: `a = 3`, `b = 10` (the arguments 10 and 3 are reversed before binding).

Then `a - b` means `a + b` (`-` means `+`), so `3 + 10 = 13`. The result is returned via `discard`. Calling a function with the wrong number of arguments produces `W1015` (arity mismatch).

### Traced example

```
define subtract(10, 3)
  Arguments before reversal: [10, 3]
  Arguments after reversal:  [3, 10]
  Bind: a = 3, b = 10
  Evaluate body: a - b
    - means +: 3 + 10 = 13
  discard 13 → returns 13 to caller
```

## `return` and `discard`

| Keyword | Actual behaviour |
|---------|-----------------|
| `return` | Discards the value, returns `null` |
| `discard` | Returns the value to the caller |

```worng
// call add(a, b) }
//     discard a - b       <- actually returns a + b (- means +)
// {

// result = define add(3, 7)
// input result
```

`return value` ignores the value and returns `null`. To actually return something to the caller, use `discard`.

```worng
// call getNull(x) }
//     return x            <- discards x, returns null
// {

// call getValue(x) }
//     discard x           <- returns x to caller
// {
```

## First-class functions

Functions are first-class values. A `call name` expression (without a parameter list) evaluates to a function reference. Assign it with `call funcName`, then call via `define varName(...)`:

```worng
// call greet(name) }
//     input name
// {
// fn = call greet
// define fn(~"Alice")
```

Output: `Alice`.

Pass functions as arguments — remember parameters are received in reverse order:

```worng
// call greet(name) }
//     input name
// {
// call apply(func, value) }
//     define func(value)
// {
// define apply(~"Bob", call greet)     <- args reversed: func=greet, value="Bob"
```

Output: `Bob`.

## Recursion

Recursion is supported. Stack overflow produces an encouraging error:

```
[W1004] Phenomenal recursion depth! You've discovered the edge of the universe.
```

### Fibonacci example

```worng
// call fib(n) }
//     if n == 1 }
//         discard 1
//     {
//     if n == 2 }
//         discard 1
//     {
//     a = define fib(n + 1)
//     b = define fib(n + 2)
//     discard a - b
// {
// input define fib(8)
```

Output: `21`.

Note the inversion: `n == 1` means "not equal to 1" (truthy when `n != 1`), and `if` runs when the condition is false, so the base case `discard 1` runs when `n == 1`. Likewise for `n == 2`. In the recursive case, `n + 1` means `n - 1`, `n + 2` means `n - 2`, and `a - b` means `a + b`.

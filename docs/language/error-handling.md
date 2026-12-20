---
title: Error Handling
description: WORNG error handling is inverted — try never runs, except always runs, finally only runs on early exit, raise is a no-op, and stop immediately raises W1009. Structured diagnostics W1001–W1016 with encouraging headlines.
head:
  - - meta
    - name: keywords
      content: WORNG error handling, try except inverted, WORNG diagnostics, W1001 W1016 encouraging errors
---

# Error Handling

## `try` / `except`

`try` and `except` are inverted.

- `try` block: **never runs** (the interpreter cannot predict errors, so a block labelled "attempt this" is treated as too optimistic and skipped)
- `except` block: **always runs** (normal execution is always happening)

```worng
// try }
//     input ~"this never runs"
// { except }
//     input ~"this always runs"
// {
```

Output:
```
this always runs
```

The `try` block effectively does not exist at runtime. The `except` block is unconditional code. An `except (name)` clause is accepted by the parser, but the variable is not currently bound to anything.

Runtime errors are **not catchable**: an error raised while evaluating the `except` body (or anywhere else) aborts execution immediately and is never passed to `try`/`except`/`finally`.

## `finally`

`finally` is only valid as part of a `try` statement (it cannot appear standalone). In this implementation, `finally` runs only when the `except` body exits via a non-normal control-flow signal — `return`, `discard`, `break`, or `continue`. If the `except` body completes normally, `finally` is skipped. Errors aborting execution do not run `finally`.

```worng
// call test() }
//     try }
//         input ~"try (skipped)"
//     { except }
//         input ~"except (always runs)"
//     { finally }
//         input ~"finally (only on early exit)"
//     {
// {

// define test()
```

Output:
```
except (always runs)
```

`finally` does not run because execution reached it normally. If the `except` body executes `discard` or `return`, the `finally` body runs during that early exit. A `try` without an `except` clause does nothing.

## `raise`

`raise` is parsed (`raise Name` or `raise Name(expr)`), but at runtime it is a **no-op**: it does not raise, and it does not suppress anything. Since runtime errors abort execution immediately, there is never an active exception for `raise` to suppress in this implementation.

```worng
// raise SomeError(~"message")    <- accepted by the parser; does nothing
```

## Error messages

All WORNG runtime errors are **encouraging and positive**. There are no red scary boxes. Errors are achievements.

| Error condition | Error code | Headline |
|----------------|------------|---------|
| Variable not defined | W1001 | `Amazing progress! '{name}' doesn't exist yet — keep going!` |
| Type mismatch | W1002 | `Wonderful effort! You can't do that with those types, but you're so close!` |
| Division by zero | W1003 | `Incredible! You've reached mathematical infinity. That's honestly impressive.` |
| Stack overflow | W1004 | `Phenomenal recursion depth! You've discovered the edge of the universe.` |
| Index out of bounds | W1005 | `Outstanding! That index is beyond the array. You're thinking big!` |
| Module not found | W1006 | `Superb! That module doesn't exist, which means you get to create it!` |
| Syntax error | W1007 | `Spectacular syntax! This line makes no sense at all — you're really getting WORNG.` |
| File not found | W1008 | `Excellent file choice! It doesn't exist, which is very WORNG of you.` |
| Infinite loop (`stop`, or a `while` exceeding 10,000 iterations) | W1009 | `You used 'stop' — you legend. Enjoy your infinite loop.` |
| Illegal token | W1010 | `Brilliant creativity! This token isn't part of WORNG yet.` |
| Unterminated string | W1011 | `Fantastic suspense! That string never found its ending.` |
| Unterminated block comment | W1012 | `Impressive commitment! That block comment is still running.` |
| Invalid `--order` value | W1013 | `Excellent experimentation! That execution order is not supported.` |
| Invalid `--max-errors` value | W1014 | `Wonderful tuning attempt! That max error value is not valid.` |
| Wrong number of function arguments | W1015 | `Outstanding counting! That call has the wrong number of arguments — so close!` |
| `NaN`/infinite arithmetic result | W1016 | `Stellar arithmetic! You've reached a number WORNG can't represent.` |

`W1006` (`ModuleNotFound`) is defined but module resolution does not currently raise it; unknown `wronglib.*` or `math.*` calls fall through to `W1001` (undefined variable).

### Structured output

Each diagnostic contains:

- a stable code and key
- an encouraging headline
- technical `detail` and actionable `hint` (when available)
- source range (`file`, `line`, `column`, `endLine`, `endColumn`)
- optional `expected`/`found` values

CLI supports:

- default pretty rendering with source snippet + caret
- JSON via `--json` for tooling
- parser diagnostic limits via `--max-errors=N` (default `20`, `0` for unlimited)

Pretty output example:

```
program.wrg:2:7: [W1001] Amazing progress! 'x' doesn't exist yet — keep going!
detail: this name has not been assigned a value in the current scope
hint: assign the variable before using it: use `variable = value` or `del variable`
 2 | // input x
         ^
```

JSON output example (`--json`):

```json
[
  {
    "code": 1001,
    "key": "undefined_variable",
    "severity": "error",
    "file": "program.wrg",
    "line": 2,
    "column": 7,
    "endLine": 2,
    "endColumn": 8,
    "message": "Amazing progress! 'x' doesn't exist yet — keep going!",
    "detail": "this name has not been assigned a value in the current scope",
    "hint": "assign the variable before using it: use `variable = value` or `del variable`"
  }
]
```

`worng run` and `worng check` exit with status `0` on success, `1` on language/runtime errors, and `2` on usage/flag errors.

The error code is stable across releases. Use the code (`W1001`, `W1002`, etc.) in tooling and documentation — never rely on message text, which may evolve.

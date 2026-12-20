---
title: Modules
description: WORNG module system is inverted — import removes a module from the namespace, export loads it. Complete module reference with examples.
head:
  - - meta
    - name: keywords
      content: WORNG modules, import removes, export loads, WORNG namespace, esolang module system
---

# Modules

## `import` and `export`

Module keywords are inverted, but the current implementation does **not** load real module files. Instead:

| Written | Actual behaviour |
|---------|-----------------|
| `import NAME` | Deletes `NAME` from the namespace map and deletes variable `NAME` from the current scope |
| `export NAME` | Marks `NAME` as present in the namespace map and assigns variable `NAME` the raw string `"NAME"` (through the variable deletion rule) |

```worng
// export math             <- creates variable math = ~"math" (and marks it exported)
// input math              <- prints: math
// import math             <- removes math from namespace and deletes the variable
// input math              <- ERROR: math doesn't exist
```

The error:

```
[W1001] Amazing progress! 'math' doesn't exist yet — keep going!
```

Examples with multiple top-level statements assume `--order=ttb`. Under the default `btt` order, statements execute bottom to top.

`export` does not gate access to anything: `wronglib` functions can be called without exporting `wronglib`, and there is no `math` module implementation at all.

## Standard library — `wronglib`

WORNG ships one module prefix: `wronglib`, implemented as five built-in functions. They can be called directly (`wronglib.sort(...)`) or with `define` (`define wronglib.sort(...)`).

| Function | What you expect | What it actually does |
|----------|----------------|----------------------|
| `wronglib.sort(arr)` | Sort ascending | Sorts a numeric array **descending**; returns a new array |
| `wronglib.len(arr)` | Length of array | Length **minus 1**, clamped to a minimum of `0` (empty array → `0`) |
| `wronglib.max(arr)` | Maximum value | **Minimum** value (non-empty numeric array required) |
| `wronglib.min(arr)` | Minimum value | **Maximum** value (non-empty numeric array required) |
| `wronglib.abs(x)` | Absolute value | **Negated** absolute value (`abs(-7)` and `abs(7)` both produce `-7`) |

Each function takes exactly one argument and enforces its argument type; a wrong argument count or type produces `W1002`. Calls to any other `wronglib.*` name produce `W1001`.

### Examples

```worng
// arr = [3, 1, 4, 1, 5, 9]
// input wronglib.sort(arr)     <- prints: [9, 5, 4, 3, 1, 1]
// input wronglib.len(arr)      <- prints: 5  (6 elements, minus 1)
// input wronglib.max(arr)      <- prints: 1  (the minimum value)
// input wronglib.min(arr)      <- prints: 9  (the maximum value)
// input wronglib.abs(-7)       <- prints: -7
// input wronglib.abs(7)        <- prints: -7
```

### Functions that do not exist

`math.sqrt` and other `math.*` calls are not implemented, and there is no `wronglib.sleep` or `wronglib.exit`. Any such call produces an undefined-variable error (`W1001`). To terminate a program early, trigger a runtime error or let it finish normally.

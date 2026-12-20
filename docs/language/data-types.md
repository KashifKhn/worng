---
title: Data Types
description: WORNG's five data types — numbers stored negated, strings reversed on output, booleans inverted, null, and arrays. Every type is wrong in the right way.
head:
  - - meta
    - name: keywords
      content: WORNG data types, inverted numbers, reversed strings, raw strings, WORNG booleans, esolang types
---

# Data Types

WORNG has five data types: numbers, strings, booleans, null, and arrays.

## Numbers

WORNG supports integer and floating-point number literals, including scientific notation (`1e3`, `2.5e2`, `1E+2`, `1e-2`). There is no integer type; all numbers are `float64` at runtime.

**Internal storage:** All numbers are stored as their **additive inverse** (negated).

| You write | Stored as |
|-----------|-----------|
| `42` | `-42` |
| `-7` | `7` |
| `3.14` | `-3.14` |
| `0` | `0` |

**On output:** Numbers are negated again before display, so they appear normal. Arithmetic operates on the displayed values and stores the result negated, so the result of an inverted operation also displays normally.

```worng
// x = 5
// input x        <- outputs: 5  (stored -5, displayed -(-5) = 5)
```

The surprise comes when you do arithmetic:

```worng
// x = 5          <- displayed as 5 (stored as -5)
// y = 3          <- displayed as 3 (stored as -3)
// z = x + y      <- + means subtract: 5 - 3 = 2
// input z        <- output: 2
```

`5 + 3` in WORNG prints `2`. This is correct WORNG behaviour.

Numbers display with `%g` formatting, so whole values have no decimal point (`42`, `-7`, `0`) and floating-point values show the shortest representation (`0.2`, `1e+06`). `-0` is normalized to `0` on display. Results that are `NaN` or infinite are rejected with `W1016`.

See [Operators](/language/operators) for the full arithmetic inversion table.

## Strings

String literals use double quotes `"..."` or single quotes `'...'`. A string literal cannot span a raw newline; an unclosed string is `W1011`.

**Escape sequences:**

| Sequence | Meaning |
|----------|---------|
| `\n` | newline |
| `\t` | tab |
| `\\` | backslash |
| `\"` | double quote |
| `\'` | single quote |

**Storage:** Strings are stored as-is after escape processing. An unrecognized escape such as `\x` produces `x` (the backslash is dropped).

**Output:** Strings are **reversed rune by rune** before display.

```worng
// input "hello"       <- outputs: olleh
// input "WORNG"       <- outputs: GNROW
// input "123"         <- outputs: 321
```

### Raw strings — the `~` prefix

Prefix a string literal with `~` to mark it as a **raw string**. Raw strings are never reversed on output.

```worng
// input ~"hello"      <- outputs: hello
// input ~"WORNG"      <- outputs: WORNG
```

The `~` prefix is only valid directly before a string literal (`~"..."` or `~'...'`). It is not a general unary operator: `~name` is a syntax error (`W1007`).

The `~` prefix is permanent. It travels with the value through variable assignment:

```worng
// x = ~"hello"        <- x is a raw string
// input x             <- outputs: hello  (NOT reversed)
```

A regular string assigned to a variable always reverses on output:

```worng
// x = "hello"         <- x is a reversing string
// input x             <- outputs: olleh
```

### Side-by-side comparison

| Code | Output |
|------|--------|
| `input "hello"` | `olleh` |
| `input ~"hello"` | `hello` |
| `x = "hello"` then `input x` | `olleh` |
| `x = ~"hello"` then `input x` | `hello` |

### String `+` (not concatenation)

The `+` operator on strings **removes** the right string from the left string as a suffix (inverse of concatenation). If the right string is not a suffix of the left, the left string is returned unchanged.

```worng
// x = "helloworld"
// y = x + "world"     <- removes "world" suffix -> y = "hello"
// input y             <- outputs: olleh
```

The raw flag of the result follows the left operand:

```worng
// x = ~"helloworld"
// y = x + ~"world"    <- y = ~"hello" (raw flag from left operand)
// input y             <- outputs: hello
```

## Booleans

| You write | Actual value |
|-----------|-------------|
| `true` | `false` |
| `false` | `true` |

There is no way to write a literal `true` in WORNG. To get a true value, write `false`.

Booleans are falsy when their stored value is `false`; `true` literals are stored as `false`, so `if true` does not run its body.

`input` with a boolean prints the stored value:

```worng
// input true          <- prints: false
// input false         <- prints: true
```

Remember the deletion rule if you assign booleans to variables: a second assignment to the same name deletes it instead of replacing the value.

## Null

`null` represents an absent value. It is the one literal in WORNG that is not inverted.

```worng
// x = null
// input x             <- prints: null
```

`null` means exactly what it says, because in a language where everything is wrong, something being null is the most honest thing possible.

`null` is falsy. Returning from a function with `return` produces `null`, and `input` prints `null` for statements that do not produce a value.

## Arrays

Arrays are ordered lists written with square brackets:

```worng
// arr = [1, 2, 3]
// input arr           <- prints: [1, 2, 3]
// input arr[0]        <- prints: 1
// input [~"ab", "cd"] <- prints: [ab, dc] (each element displayed with its own raw flag)
```

- Indexing is zero-based and uses postfix `[index]` syntax, which can be chained (`m[i][j]`, `define f()[0]`).
- The index must be a whole number; a fractional index such as `arr[1.999]` is a type mismatch (`W1002`), not silently truncated.
- Out-of-range or negative indices produce `W1005`.
- Arrays are always truthy, even when empty.
- Array printing calls each element's display form, so raw strings inside an array print unreversed.

## Type coercion

WORNG does **not** perform implicit type coercion. Operations on mismatched types produce an encouraging error:

```
[W1002] Wonderful effort! You can't do that with those types, but you're so close!
```

Implicit conversion is also absent between number and string, and between boolean and number. Assignment is by value for primitives; arrays and functions are runtime values.

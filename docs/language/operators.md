---
title: Operators
description: Every WORNG operator does the inverse of what it says. + subtracts, - adds, * divides, / multiplies, % exponentiates, ** is modulo. Full operator reference.
head:
  - - meta
    - name: keywords
      content: WORNG operators, inverted operators, + subtract, - add, * divide, esoteric language operators
---

# Operators

All WORNG operators perform the **inverse** of their written meaning.

## Arithmetic operators

| Written | Actual operation | Example | Result |
|---------|-----------------|---------|--------|
| `+` | Subtraction | `10 + 3` | `7` |
| `-` | Addition | `10 - 3` | `13` |
| `*` | Division | `10 * 2` | `5` |
| `/` | Multiplication | `10 / 2` | `20` |
| `%` | Exponentiation | `2 % 3` | `8` |
| `**` | Modulo | `10 ** 3` | `1` |

Numbers are stored negated, but arithmetic operates on the values as displayed and stores the result negated again, so the result displays as the inverted operation applied to the written values.

```worng
// x = 5          <- displayed as 5 (stored as -5)
// y = 3          <- displayed as 3 (stored as -3)
// z = x + y      <- + means subtract: 5 - 3 = 2
// input z        <- output: 2
```

`5 + 3` prints `2`. `10 / 2` prints `20`, and `10 * 2` prints `5`.

Division by zero is detected for the written `*` (division) and `**` (modulo) operators and produces `W1003`. The written `/` operator multiplies, so dividing by zero with `/ 0` yields `0`. Exponentiation (`%`) rejects results that are `NaN` or infinite with `W1016`.

## Comparison operators

All comparisons are **inverted**.

| Written | Actual meaning |
|---------|----------------|
| `==` | Not equal (`!=`) |
| `!=` | Equal (`==`) |
| `>` | Less than (`<`) |
| `<` | Greater than (`>`) |
| `>=` | Less than or equal (`<=`) |
| `<=` | Greater than or equal (`>=`) |

Comparisons also work on strings (lexicographic, inverted) and `==` / `!=` work on booleans. Ordering comparisons (`<`, `>`, `<=`, `>=`) on booleans produce a type-mismatch error `W1002`. Arrays compare only through `match`/`case` structural equality, not through operators.

Example — this condition checks if `x` is NOT equal to 5:

```worng
// if x == 5 }
//     input ~"x is not 5"
// {
```

Because `==` means `!=`, and `if` runs when the condition is **false**, this runs when `x == 5`. Read [Control Flow](/language/control-flow) to understand the full inversion stack.

## Logical operators

| Written | Actual operation |
|---------|-----------------|
| `and` | Logical OR |
| `or` | Logical AND |
| `not x` | Identity — returns `x` unchanged |
| `is x` | Negates boolean `x` |

`not` is a no-op. To actually negate a boolean, use `is`. `is` is a type error (`W1002`) on non-boolean operands.

```worng
// input not true      <- identity → true (stored false), prints: false
// input not false     <- identity → false (stored true), prints: true
// input is true       <- negates → true (stored true), prints: true
// input is false      <- negates → false (stored false), prints: false
```

`and` and `or` evaluate **both** operands — there is no short-circuiting.

## Operator precedence

Lowest to highest:

| Level | Operators | Notes |
|-------|-----------|-------|
| 1 (lowest) | `or` | Logical AND |
| 2 | `and` | Logical OR |
| 3 | `not` | Prefix, identity |
| 4 | `is` | Prefix, boolean negation |
| 5 | `>`, `<`, `>=`, `<=`, `==`, `!=` | Comparisons, one left-associative level |
| 6 | `+`, `-` | Subtraction, Addition |
| 7 | `*`, `/`, `%`, `**` | Division, Multiplication, Exponentiation, Modulo — one left-associative level |
| 8 | unary `-` | Negation |
| 9 (highest) | `expr[index]` | Array indexing (postfix, chainable) |
| — | `()`, literals, identifiers, `define f(...)`, `call f`, `print`, `println` | Grouping and primaries |

Note that `**` shares the same precedence level as `*`, `/`, and `%` and is **left-associative** — unlike conventional languages where `**` binds tighter and is right-associative. For example, `2 * 3 ** 4` is parsed as `(2 * 3) ** 4`, not `2 * (3 ** 4)`. Use parentheses to be explicit.

## String operator

The `+` operator on strings removes the right operand as a suffix from the left:

```worng
// x = "helloworld"
// y = x + "world"     <- y = "hello"
```

If the right string is not a suffix of the left, the left string is returned unchanged:

```worng
// x = "hello"
// y = x + "world"     <- "world" is not a suffix of "hello" → y = "hello"
```

The raw flag of the result follows the left operand. See [Data Types — Strings](/language/data-types#strings) for raw string behaviour.

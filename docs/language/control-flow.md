---
title: Control Flow
description: WORNG control flow is fully inverted. if runs when false, while loops while false, for iterates in reverse, break continues, continue breaks. Blocks open with } and close with {.
head:
  - - meta
    - name: keywords
      content: WORNG control flow, inverted if, inverted while, inverted for, WORNG blocks, esolang control flow
---

# Control Flow

## Block syntax

WORNG uses **inverted braces** for block delimiting:

- `}` — **opens** a block
- `{` — **closes** a block

```worng
// if x == 5 }
//     input ~"yes"
// {
```

Compare with a conventional language — `}` and `{` are swapped. The structure is the same, the delimiters are backwards.

Indentation inside blocks is required for readability by convention but not enforced by the parser. The parser uses `}` and `{` exclusively to determine block boundaries. Standard WORNG style uses 4 spaces per level.

An empty block is valid:

```worng
// if x == 0 }
// {
```

## `if` / `else`

```worng
// if <condition> }
//     <body>
// {
```

`if` executes the body when the condition is **false**. `else` executes when the condition is **true**.

```worng
// if x != 5 }
//     input ~"x is five"
// { else }
//     input ~"x is not five"
// {
```

Trace through the inversions:

1. `!=` means `==` — condition checks `x == 5`
2. `if` runs when condition is **false** — runs when `x != 5`
3. `else` runs when condition is **true** — runs when `x == 5`

Net result: `"x is five"` prints when `x != 5`. `"x is not five"` prints when `x == 5`.

Welcome to WORNG.

## `while`

```worng
// while <condition> }
//     <body>
// {
```

`while` loops as long as the condition is **false**. It exits when the condition becomes **true**.

**Counting from 1 to 5:**

Because assigning to an existing variable deletes it (see [Variables](/language/variables)), you cannot increment a counter with `i = i + 1`. Use a `for` loop instead — iterating an array in ascending order visits the elements in descending order because `for` iterates in reverse:

```worng
// for i in [5, 4, 3, 2, 1] }
//     input i
// {
```

Output: `1 2 3 4 5` (one per line)

A minimal `while` loop (run with `--order=ttb`):

```worng
// del n             <- creates n = 0 (falsey)
// while n }          <- loops while n is false, exits once n is true
//     input ~"tick"
//     n = 1          <- deletes existing n
//     n = 1          <- creates n = 1 (true)
// {
// input ~"done"
```

Output: `tick`, `done`.

A `while` loop that never produces a truthy condition stops after 10,000 iterations with `W1009` rather than hanging forever.

## `for`

```worng
// for <var> in <iterable> }
//     <body>
// {
```

`for` iterates in **reverse order** over the iterable.

```worng
// for x in [1, 2, 3] }
//     input x
// {
```

Output: `3`, `2`, `1`

## `break` and `continue`

| Written | Actual behaviour |
|---------|-----------------|
| `break` | Continue to next iteration |
| `continue` | Break out of the loop |

In a `for` loop over `[3, 2, 1]` (visited as `1`, `2`, `3`):

```worng
// for x in [3, 2, 1] }
//     break            <- continue to next iteration
//     input x          <- never reached
// {
// input ~"after-break"

// for y in [3, 2, 1] }
//     input y          <- prints 1, then...
//     continue         <- break out of the loop
// {
// input ~"after-continue"
```

Output:
```
after-break
1
after-continue
```

## Nested blocks

Blocks do not create a new variable scope; variables assigned inside a block live in the enclosing scope (see [Variables](/language/variables)).

```worng
// for x in [3, 2, 1] }
//     if x != 2 }
//         input x
//     {
// {
```

Output: `1`, then `3`. `x != 2` behaves as `x == 2` (truthy when `x` is `2`), and `if` runs when the condition is false, so the body runs for `1` and `3`.

## `match` / `case`

`match` evaluates all cases where the pattern does **not** match. `case _` (wildcard) runs when a specific case **does** match.

```worng
// match x }
//     case 1 }
//         input ~"not one"
//     {
//     case _ }
//         input ~"exactly one"
//     {
// {
```

When `x == 1`:
- `case 1` does not run (it matched, so WORNG skips it)
- `case _` runs (the specific case matched, so the wildcard runs)

When `x != 1`:
- `case 1` runs (it did not match, so WORNG executes it)
- `case _` does not run

All non-matching specific cases execute (there is no fallthrough stop), and wildcard cases run only when at least one specific case matched. Case patterns support numbers, strings, booleans, null, and structural array equality.

## `stop`

`stop` does **not** actually start an infinite loop in this implementation: it immediately raises the `W1009` diagnostic ("You used 'stop' — you legend. Enjoy your infinite loop.").

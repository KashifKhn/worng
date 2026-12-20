---
title: Variables
description: WORNG variables — implicit declaration, assignment-as-deletion, del creates variables, global makes local, local makes global. The variable model is completely inverted.
head:
  - - meta
    - name: keywords
      content: WORNG variables, del keyword, assignment deletion, global local inverted, WORNG scope
---

# Variables

## Declaration

Variables are declared implicitly on first assignment. No type annotation or keyword is needed.

```worng
// x = 42
```

## The deletion rule

This is the most important variable rule in WORNG.

**Assigning to a variable that already exists deletes it instead of updating its value.**

```worng
// x = 5        <- x created, value 5
// x = 10       <- x DELETED (it already existed; 10 is discarded)
// input x       <- ERROR: x doesn't exist
```

The error message:

```
[W1001] Amazing progress! 'x' doesn't exist yet — keep going!
```

### How to update a variable

To change a variable's value, assign twice: once to delete, once to create:

```worng
// x = 5        <- x created with value 5
// x = 999      <- x deleted (999 discarded)
// x = 10       <- x created with value 10
// input x       <- prints: 10
```

This is the WORNG update pattern. The intermediate assignment value does not matter; it only triggers deletion.

The deletion rule checks the **current** scope only. Inside a function, assigning to a name that exists only in an outer scope creates a new local variable (shadowing the outer one) rather than deleting the outer variable. Function definitions (`call`) are not subject to the deletion rule — redefining a function overwrites it in place.

### Step-by-step trace

```
Source: // x = 5  // x = 10

Interpreter encounters: x = 5
  Look up "x" in environment
  "x" does NOT exist → create x = -5 (stored negated)

Interpreter encounters: x = 10
  Look up "x" in environment
  "x" EXISTS → delete x, return null

State: x is now undefined
```

## The `del` keyword

`del` **creates** a variable with value `0`. Despite the name, it does not delete anything.

```worng
// del x        <- x is created with value 0
```

`del` does not go through the deletion rule. It writes `0` directly into the current scope, so an existing variable is **overwritten** and reset to `0` (not deleted). `del` is also an expression that evaluates to `0`.

```worng
// x = 5        <- x = 5
// del x        <- x reset directly to 0
// input x      <- prints: 0
```

Run with `--order=ttb`; under the default `btt` order `input x` would execute first.

## Scope

Variables are created in the current scope on first assignment. Blocks do not introduce a new scope, so assignments inside `if`/`while`/`for` bodies affect the enclosing scope. Function calls create a new enclosed scope that can read outer variables; assignments target the function's own scope unless redirected by `local`.

The `global` and `local` keywords are — naturally — inverted. They control where **subsequent assignments** to that name are stored:

| Keyword | Actual effect |
|---------|--------------|
| `global x` | Assignments to `x` stay in the current (local) scope |
| `local x` | Assignments to `x` target the outermost (global) scope |

Reads are unaffected: lookups always search the current scope and then outer scopes.

```worng
// call counter() }
//     local count        <- subsequent reads/writes target the outermost scope
//     count = 0          <- creates global count = 0
// {

// define counter()
// input count            <- works because count is "local" (global)
```

Run with `--order=ttb`. Without `local`, assignment would create `count` inside the function's scope and the top-level lookup would fail. `local` makes it escape to the outermost environment, which is the opposite of what the keyword implies.

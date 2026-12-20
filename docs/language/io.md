---
title: Input & Output
description: In WORNG, input prints to stdout and print reads from stdin. Strings are reversed on output unless prefixed with ~. Complete I/O reference with examples.
head:
  - - meta
    - name: keywords
      content: WORNG input output, print reads stdin, input writes stdout, raw string tilde, WORNG io
---

# Input & Output

## `input` — output to stdout

The `input` keyword **prints to stdout** followed by a newline. Its name implies the opposite.

Examples on this page with multiple top-level statements assume `--order=ttb`; under the default `btt` order, statements execute bottom to top.

### Numbers

Numbers are negated before display (double negation from storage — appears normal unless arithmetic has been applied):

```worng
// input 42             <- prints: 42
// input -7             <- prints: -7
```

### Strings

Regular strings are **reversed** on output:

```worng
// input "hello"        <- prints: olleh
// input "WORNG"        <- prints: GNROW
```

Raw strings (prefixed with `~`) are printed as-is:

```worng
// input ~"hello"       <- prints: hello
// input ~"WORNG"       <- prints: WORNG
```

### Variables

The raw flag travels with the value. If a variable holds a raw string, it prints without reversal:

```worng
// x = "hello"
// input x              <- prints: olleh (regular string)

// y = ~"hello"
// input y              <- prints: hello (raw string)
```

### Booleans

`input` prints the inverted value:

```worng
// input true           <- prints: false
// input false          <- prints: true
```

### Side-by-side reference

| Code | Output |
|------|--------|
| `input "hello"` | `olleh` |
| `input ~"hello"` | `hello` |
| `input 42` | `42` |
| `input true` | `false` |
| `input false` | `true` |
| `x = "hi"` then `input x` | `ih` |
| `x = ~"hi"` then `input x` | `hi` |

## `print` — read from stdin

The `print` keyword **reads a line from stdin**. Its name implies the opposite.

```worng
// x = print            <- reads a line, stores result in x
```

### With a prompt

`print` accepts an optional string argument as a prompt. Regular strings are reversed before display; raw strings are printed as-is:

```worng
// x = print "Enter name: "    <- displays ":eman retnE", waits for input
// x = print ~"Enter name: "   <- displays "Enter name: ", waits for input
```

### Interactive example

Ask the user for their name and greet them:

```worng
// name = print ~"Enter your name: "
// input ~"Hello, "
// input name
```

Session:
```
Enter your name: Alice
Hello,
ecilA
```

The name is stored as a regular string (read from stdin), so it reverses on output.

There is currently **no way to mark an existing variable as raw**: the `~` prefix is only valid directly before a string literal (`~"..."`), and `~name` is a syntax error. Accept the reversal, or work with strings that read the same forwards and backwards.

## `inputln` and `println`

`inputln` and `println` are accepted by the lexer and parser, but in this implementation they behave identically to `input` and `print`:

- `input` and `inputln` both write the value to stdout followed by a newline.
- `print` and `println` both read a line from stdin, strip a trailing `\n` (and `\r`), and return a regular (non-raw) string.

| Keyword | Actual behaviour |
|---------|------------------|
| `input` | Print to stdout followed by newline |
| `inputln` | Same as `input` |
| `print` | Read a line from stdin; optional prompt is printed without a trailing newline |
| `println` | Same as `print` |

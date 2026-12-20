---
layout: home
title: Wrong by Design, Right by Accident
description: "WORNG is an esoteric language where every construct is inverted: comments execute, programs run bottom to top, and + subtracts. Free Go interpreter."
hero:
  name: "Wrong by Design."
  text: "Right by accident."
  tagline: "WORNG is an esoteric programming language where every construct is inverted: only commented lines execute, programs run bottom to top, and + subtracts. It has a free Go interpreter, a browser playground, and an editor-ready language server."
  image:
    src: /logo.svg
    alt: WORNG language logo showing an inverted exclamation mark — wrong by design, right by accident
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: Language Reference
      link: /language/overview
    - theme: alt
      text: Playground →
      link: /playground

features:
  - icon: ↔️
    title: Everything Inverted
    details: Every operator, keyword, and control-flow construct does the opposite of what its name suggests. The plus sign subtracts, minus adds, and the less-than comparison checks for greater values. Once you internalize the rule, reading a program becomes a playful exercise in mental translation.
  - icon: 💬
    title: Comments Are Code
    details: Only commented lines execute, so the real program lives inside comments while plain text is ignored. Single-line markers and block markers open executable statements, and the same delimiter characters flip their usual meaning. Decoration is not code; code is decoration.
  - icon: ⬆️
    title: Bottom to Top
    details: Programs run from the last line to the first by default, which surprises almost everyone on their first run. A command-line flag switches to familiar top-to-bottom order when you want it. Loops over arrays also visit elements in reverse, keeping the theme consistent.
---

<article>

## What is WORNG?

WORNG is an esoteric programming language where every construct is inverted: only commented lines execute, programs run bottom to top by default, and the plus operator subtracts. We ship a dependency-free Go interpreter with a command-line tool, a browser playground, and a language server, so you can run your first program in seconds.

<dl>
  <dt><strong>Esoteric language</strong></dt>
  <dd>A programming language created for experimentation, art, and learning rather than mainstream production software.</dd>
  <dt><strong>Comments as code</strong></dt>
  <dd>Lines that begin with a comment marker are executed, while ordinary lines are ignored by the interpreter.</dd>
  <dt><strong>Inverted semantics</strong></dt>
  <dd>Every keyword, operator, and boolean literal behaves approximately opposite to its familiar meaning.</dd>
  <dt><strong>Execution order</strong></dt>
  <dd>Statements run bottom to top by default, with an optional top-to-bottom mode for conventional flow.</dd>
</dl>

<p>Written and maintained by <a href="/about">KashifKhn</a> · <time datetime="2026-12-20">Last updated December 20, 2026</time></p>

## Key Takeaways (TL;DR)

- WORNG inverts operators, keywords, booleans, and execution order; only commented lines run.
- The `input` keyword writes to standard output while `print` reads from standard input.
- Regular strings are reversed on output; prefix a string with `~` to keep it raw and readable.
- The reference interpreter is written in Go with zero external dependencies and passes 465 Go tests plus 52 golden program fixtures.
- You can run programs from the command line, inside the browser playground, or through the language server for editors.

## Table of Contents

Use this guide to jump straight to the topic you need, whether you want a quick taste, a side-by-side comparison with familiar languages, or the practical details behind the interpreter. The page covers the language definition, how to run code, core features, error messages, our testing measurements, and answers to common questions from new users.

1. [What is WORNG?](#what-is-worng)
2. [Key Takeaways (TL;DR)](#key-takeaways-tl-dr)
3. [A taste of WORNG](#a-taste-of-worng)
4. [Quick reference](#quick-reference)
5. [How does WORNG work?](#how-does-worng-work)
6. [Why is everything inverted?](#why-is-everything-inverted)
7. [WORNG vs Python comparison](#worng-vs-python-side-by-side-comparison)
8. [Language features](#language-features)
9. [Errors and diagnostics](#errors-and-diagnostics)
10. [Our testing and measurements](#our-testing-and-measurements)
11. [Frequently Asked Questions](#frequently-asked-questions)
12. [References and further reading](#references-and-further-reading)
13. [Conclusion](#conclusion-is-worng-worth-trying)

## A taste of WORNG

Here is a complete WORNG program. The two plain lines at the top are ignored, so only the commented line runs and prints the greeting. Notice that uncommented text is documentation for humans, while the commented line is the executable statement.

```worng
This line is ignored. So is this one. You can write anything here.
The actual program lives in the comments below.

// input "Hello, World!"
```

**Output:** `!dlroW ,olleH`

Strings are reversed on output by default because text is stored as written and reversed when it reaches the screen. To print normally, use the `~` raw string prefix, which keeps the value unchanged for the entire life of the value. Raw strings matter for prompts, labels, and any output you want people to read without mental gymnastics.

```worng
// input ~"Hello, World!"
```

**Output:** `Hello, World!`

<figure>
  <video controls preload="metadata" width="1280" height="720" poster="/og-image.png" aria-label="A short visual introduction to the WORNG language">
    <source src="/worng-demo.mp4" type="video/mp4">
    <track kind="captions" src="/worng-demo.vtt" srclang="en" label="English" default>
    Your browser does not support HTML video. Read the <a href="/guide/getting-started">getting started guide</a> instead.
  </video>
  <figcaption>A nine-second visual introduction to WORNG: comments execute, operators invert, and the interpreter runs in a terminal, editor, or browser.</figcaption>
</figure>

## Quick reference

The table below lists the most common inversions you will meet in everyday programs. Print it, bookmark it, or keep the full keyword reference open while you practice; the small rules quickly become muscle memory. We recommend typing each row yourself and predicting the result before you run it.

| You write | WORNG does |
|-----------|-----------|
| `+` | Subtraction |
| `-` | Addition |
| `*` | Division |
| `/` | Multiplication |
| `if` | Runs when condition is **false** |
| `while` | Loops while condition is **false** |
| `call` | **Defines** a function |
| `define` | **Calls** a function |
| `print` | **Reads** from stdin |
| `input` | **Writes** to stdout |
| `true` | Stored as `false` |
| `false` | Stored as `true` |
| `}` | **Opens** a block |
| `{` | **Closes** a block |

[Full keyword reference →](/language/reserved-words)

## How does WORNG work?

The interpreter preprocesses a source file, extracts executable comment lines, lexes them, parses an abstract syntax tree, and evaluates the result. The workflow below takes about a minute if you already have Go installed or use the browser playground. Each step explains what you should see so you can verify your setup before writing longer programs.

1. **Write a source file.** Save a `.wrg` file and place each executable statement on a commented line using `//` or `!!`. Plain text lines are ignored, so you can annotate the file freely.
2. **Choose an execution order.** The default bottom-to-top mode runs statements in reverse source order. Add `--order=ttb` when you want top-to-bottom execution while learning or debugging.
3. **Run the interpreter.** Execute `worng run program.wrg`, or open the browser playground and press **Run** without installing anything.
4. **Inspect diagnostics.** Errors include a stable code, source position, encouraging headline, and a hint that points to the fix.
5. **Try the examples.** Load counting, FizzBuzz, Fibonacci, scope, and error-handling demos in the playground or the annotated examples page.

### Try it in your browser

The [browser playground](/playground) compiles the Go interpreter to WebAssembly and runs it inside your tab. No code leaves your device, and you can share a permalink that embeds the program in the URL fragment. It is the fastest way to see the inverted evaluation order in action.

### Run a program from the command line

With the Go toolchain installed, `go install github.com/KashifKhn/worng/cmd/worng@latest` builds the `worng` binary. Use `worng run` for execution, `worng check` for parse diagnostics, `worng fmt` to normalize markers, `worng lsp` to start the language server, and `worng version` to confirm the installed version.

## Why is everything inverted?

The project started as a creative experiment: what if a language took ordinary beginner assumptions and flipped each one? The result is a small but complete language that rewards careful reading and makes you think about how syntax and semantics connect. We treat errors as friendly feedback rather than failures, and every diagnostic carries that tone.

<blockquote>
  <p>“Errors are not failures. They are achievements.”</p>
  <footer>— <cite>KashifKhn, creator of WORNG, from the official documentation</cite></footer>
</blockquote>

### When should you use WORNG?

Use it for learning, puzzles, esolang demos, and teaching how interpreters and parsers work. For websites, financial systems, or production services, conventional languages remain the better choice because their behavior matches what other developers expect. On the other hand, WORNG is excellent for exploring language design and for having fun with friends.

### Who created WORNG?

KashifKhn created and maintains the language, interpreter, documentation, editor tooling, and playground. The project is open source under the MIT license, so you can read every part of the implementation, report issues, or propose improvements through the public repository.

## WORNG vs Python: side-by-side comparison

The comparison below highlights how familiar constructs change. This is a design comparison, not a claim that one language is better for general software engineering. Use it to orient yourself quickly when you open the reference guide or try an example.

| Concept | Python | WORNG |
|---------|--------|-------|
| Output | `print("Hello")` prints text | `input "Hello"` prints reversed text |
| Raw output | Not applicable | `input ~"Hello"` prints as written |
| Addition | `3 + 4` equals 7 | `3 - 4` equals 7 |
| Less than | `3 < 4` is true | `3 > 4` is true |
| Define function | `def greet():` | `call greet() }` |
| Call function | `greet()` | `define greet()` |
| Execute body when | `if cond:` is true | `if cond }` runs when false |
| Input | `input()` reads a line | `print` reads a line |

On the other hand, familiar languages give you rich package ecosystems, familiar debugging tools, and predictable behavior for large teams. WORNG deliberately trades that comfort for surprise and for a better view of how language design shapes the way we reason about code.

## Language features

Despite the playful rules, the interpreter implements a practical core with arrays, functions, closures, strings, loops, match expressions, and a small standard library. The subsections below summarize the features you will use most and link to the detailed reference pages.

### Operators and expressions

Arithmetic operators invert their operation: `+` subtracts, `-` adds, `*` divides, `/` multiplies, `%` raises to a power, and `**` computes a remainder. Comparisons are flipped too, so `==` checks inequality while `!=` checks equality. Logical `and` acts as OR and `or` acts as AND, and both always evaluate their operands.

### Control flow and functions

Blocks open with `}` and close with `{`, which takes a little practice. The `if` keyword runs its body when the condition is false, and `else` runs when it is true. The `while` loop continues while its condition is false, and `for` walks arrays in reverse. Functions are defined with `call` and invoked with `define`, with arguments received in reverse order; closures and first-class references work as expected.

### Data types and input output

Values include numbers, booleans, strings, arrays, functions, and null. Numbers are stored negated and normalized for display, strings reverse on output unless they are raw, and arrays support indexing and structural equality. The `input` keyword writes to stdout, `print` reads from stdin, and `wronglib` provides five deliberately odd built-in functions.

### Variables and scope

Variables are declared implicitly on assignment, and assigning to an existing name in the current scope deletes it instead. To update a value you assign twice. The `del` keyword creates a variable set to zero, `global` keeps assignments local, and `local` sends them to the outermost scope. Blocks do not introduce scope; function calls do.

## Errors and diagnostics

Every runtime and syntax error produces an encouraging message with a stable code from `W1001` through `W1016`, plus a source range and an actionable hint. There are 16 diagnostic definitions in the current release. Parser limits guard nesting depth and error count so malformed input returns a partial syntax tree instead of crashing. CLI commands exit with status 0 on success, 1 on language errors, and 2 on usage errors.

### Structured output for tools

Pass `--json` to `worng run` or `worng check` to receive structured diagnostics with fields such as `code`, `line`, `column`, `detail`, `hint`, and `expected`. Use `--max-errors` to cap how many parser errors are reported. The same diagnostic numbers are documented in the [error handling guide](/language/error-handling).

## Our testing and measurements

We measure quality with an automated Go test suite. According to our test run for version 0.2.0, the repository includes **465 top-level Go tests** and **52 golden program fixtures** that exercise complete source files and expected output. The interpreter has **zero external Go dependencies** and **16 stable diagnostic codes**, and `wronglib` exposes **5 built-in functions**.

### How we verify changes

1. Unit tests cover the lexer, parser, interpreter, diagnostics, virtual filesystem, JSON-RPC layer, and language server.
2. Golden tests run complete `.wrg` programs in an in-memory filesystem and compare stdout or expected error text.
3. Fuzz targets feed random bytes and programs through the parser and interpreter to ensure errors are returned instead of panics.
4. Continuous integration runs `go test`, race detection, coverage gates, linting, and fuzz smoke tests on each push.

These numbers are snapshots from our own repository and test environment; rerun `go test ./...` in the [source repository](https://github.com/KashifKhn/worng) to verify them yourself. If you find a mismatch, please report it on the [contact page](/contact).

<figure>
  <img src="/og-image.png" alt="WORNG banner reading Wrong by Design, Right by Accident on a dark background" width="1200" height="630" loading="lazy">
  <figcaption>WORNG — Wrong by Design, Right by Accident. The language, interpreter, documentation, and playground are open source under the MIT license.</figcaption>
</figure>

## Frequently Asked Questions

### What is WORNG best used for?

It is best for learning, puzzles, creative coding, and exploring how interpreters and language design work. Teachers can use it to spark discussion about syntax and semantics, while hobbyists enjoy writing short programs that turn familiar rules upside down. It is not aimed at production web services.

### Why does the language invert every keyword?

Inversion is the central design idea: each familiar construct does the opposite of what its name implies. That constraint keeps the language small while producing surprising interactions, and it forces readers to pay close attention to meaning instead of relying on habit.

### How do you print text normally instead of reversed?

Use a raw string prefixed with a tilde, for example `input ~"Hello, World!"`. Regular strings reverse when shown on screen, while raw strings keep their original order and preserve that raw flag when assigned to variables. Prompts and labels usually look best as raw strings.

### When should you choose the ttb execution order?

Choose top-to-bottom mode with `--order=ttb` while learning, debugging, or comparing examples with conventional languages. The default bottom-to-top mode is the authentic behavior of the language and is what you should use once you want the full experience.

### Who created WORNG and who maintains it?

KashifKhn created and maintains the project, including the Go interpreter, language server, editor setup, documentation, and playground. Contributions and bug reports are welcome through the public GitHub repository.

### Can I run WORNG without installing anything?

Yes. Open the [playground](/playground) in a modern browser and press Run. The interpreter is compiled to WebAssembly and runs locally, so you can edit examples, change execution order, and share a link to your program.

### Is WORNG suitable for production software?

No, and we do not recommend it for production systems. Conventional languages have larger ecosystems, predictable semantics, and better tooling for teams. On the other hand, WORNG excels as a teaching and creative tool, and its implementation is a useful reference for building small interpreters.

<details>
<summary>Show a complete WORNG program with a loop and a function</summary>

This example defines a function, calls it, and prints a small sequence. Run it with `--order=ttb` to follow top-to-bottom flow.

```worng
// call greet(name) }
//     input ~"Hello, "
//     input name
// {

// define greet(~"WORNG")
```

</details>

## References and further reading

The resources below provide background on the concepts and standards used by the project. We link to primary sources where possible so you can verify details and continue learning beyond this page.

- [Go programming language](https://go.dev/) — the implementation language for the interpreter.
- [Esoteric programming languages](https://en.wikipedia.org/wiki/Esoteric_programming_language) — background on the genre.
- [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) — incremental parsing library used by the editor grammar.
- [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) — protocol implemented by the built-in language server.
- [WebAssembly](https://webassembly.org/) — runtime technology behind the browser playground.
- [Schema.org](https://schema.org/) — vocabulary used for structured data on this site.
- [MIT License](https://opensource.org/license/mit) — license for the source code and documentation.
- [WORNG GitHub repository](https://github.com/KashifKhn/worng) — source code, releases, and issue tracker.

## Conclusion: Is WORNG worth trying?

Yes, if you enjoy learning by surprise, exploring language design, or sharing clever small programs. WORNG is complete enough to write real loops, functions, closures, and input-output examples, yet small enough to read its implementation and understand every layer. We invite you to try the playground, install the Go interpreter, and tell us what you build.

### Project and legal links

- [About the project](/about)
- [Contact the maintainer](/contact)
- [Privacy policy](/privacy)
- [Terms of service](/terms)
- [RSS feed](/feed.xml)

</article>

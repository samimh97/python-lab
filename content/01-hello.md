## What is a program?

A program is a list of instructions. Python reads them **from top to bottom, one line at a time**, and does exactly what each line says. Nothing more, nothing less.

Below is a real Python editor. Press **▶ Run** (or `Ctrl+Enter`) and watch the output appear underneath:

```python
print("Hello, world!")
print("I am learning Python.")
```

`print()` is a **function**: a named action Python already knows how to do. You *call* it by writing its name followed by parentheses, and you put what you want shown *inside* the parentheses.

The text inside the quotes is called a **string**. You can use double quotes `"like this"` or single quotes `'like this'`. Python doesn't mind, as long as both ends match.

:::tip Change things!
Every code box on this site is editable. Change the message above, run it again, and break it on purpose. Experimenting is the fastest way to learn.
:::

## Printing several things at once

Give `print()` several values separated by commas and it prints them in one line with a space between each:

```python
print("Planets in our solar system:", 8)
print("Pi is roughly", 3.14159)
print(2 + 3, "is five")
```

Notice that `2 + 3` was *calculated* before printing. Numbers don't need quotes. Text does.

```python
print("2 + 3")   # this is text, printed as-is
print(2 + 3)     # this is maths, printed as the answer
```

## Comments: notes for humans

Everything after a `#` on a line is a **comment**. Python ignores it completely. Comments explain *why* your code does something, for other people and for future-you.

```python
# This program greets a visitor
print("Welcome to the lab!")   # a comment can also sit at the end of a line
# print("This line is switched off")
```

Turning a line into a comment ("commenting it out") is a handy trick to switch code off without deleting it. In the editor, `Ctrl+/` toggles comments on the selected lines.

## Errors are your friends

Everyone makes mistakes when typing code: beginners and experts alike. When Python can't understand something it stops and shows an **error message**. Run this broken line:

```python error
print("Hello, world!)
```

Python says `SyntaxError` and points at the problem: the closing quote is missing, so the string never ends. Read error messages from the **bottom up**: the last line tells you *what* went wrong, and the lines above tell you *where*. On this site, the line with the error is also highlighted in red in the editor.

Two more classic mistakes:

```python error
Print("Python is case-sensitive")
```

```python error
print "Python 3 needs parentheses"
```

:::note print() can change its separators
`print()` has two optional settings: `sep` (what goes *between* the values, a space by default) and `end` (what goes *after* them, a newline by default).

```python
print("H", "2", "O", sep="")
print(2026, 12, 26, sep="-")
print("Loading", end="")
print("...", end="")
print(" done!")
```
:::

:::book
- *Learn Python 3 the Hard Way*: Exercises 1–2 (first program, comments)
- *Head First Python*: Chapter 1 (the basics)
:::

## Exercises

:::exercise boot-sequence | 🚀 Mission Control boot sequence | 1
The space station's computer needs a startup message. Write a program that prints **exactly** these three lines:

```output
Booting Python Lab...
Systems check: OK
Hello, world!
```

Spelling, capital letters and punctuation all matter: computers are very literal.
---starter
# Print the three boot lines below
print("Booting Python Lab...")
---tests
expected = ["Booting Python Lab...", "Systems check: OK", "Hello, world!"]
# test: Prints exactly three lines
assert len(lines) == 3, f"Expected 3 lines of output, but your program printed {len(lines)}."
# test: Line 1 is correct
assert lines[0] == expected[0], f"Line 1 should be {expected[0]!r} but was {lines[0]!r}"
# test: Line 2 is correct
assert lines[1] == expected[1], f"Line 2 should be {expected[1]!r} but was {lines[1]!r}"
# test: Line 3 is correct
assert lines[2] == expected[2], f"Line 3 should be {expected[2]!r} but was {lines[2]!r}"
---hint
You need one `print(...)` per line. The first one is already done for you.
---hint
Copy the text *exactly*, including the colon in `Systems check: OK` and the comma in `Hello, world!`.
---solution
print("Booting Python Lab...")
print("Systems check: OK")
print("Hello, world!")
:::

:::exercise fix-the-spell | 🪄 Fix the broken spell | 1
A wizard's apprentice wrote this spell, but it has **three bugs** and won't even start. Run it, read each error message, fix the bug, and run again until the spell works. It should print:

```output
Abracadabra!
The rabbit appears.
Ta-da!
```
---starter
print("Abracadabra!)
Print("The rabbit appears.")
print("Ta-da!"
---tests
# test: Prints "Abracadabra!"
assert len(lines) >= 1 and lines[0] == "Abracadabra!", "The first line should be: Abracadabra!"
# test: Prints "The rabbit appears."
assert len(lines) >= 2 and lines[1] == "The rabbit appears.", "The second line should be: The rabbit appears."
# test: Prints "Ta-da!"
assert len(lines) >= 3 and lines[2] == "Ta-da!", "The third line should be: Ta-da!"
# test: Nothing extra is printed
assert len(lines) == 3, f"Expected exactly 3 lines, got {len(lines)}."
---hint
Line 1: every string needs a quote at **both** ends.
---hint
Line 2: Python is case-sensitive. The function is `print`, not `Print`.
---hint
Line 3: every opening bracket `(` needs a closing one `)`.
---solution
print("Abracadabra!")
print("The rabbit appears.")
print("Ta-da!")
:::

:::exercise label-maker | 🧪 Lab label maker | 2
The chemistry lab needs labels printed in a special format. Using `print()` with the `sep` and `end` options (see the note above), print these three lines:

```output
H2O
2026-12-26
Mixing.....done!
```

**Rules for this one:**
- Line 1 must come from `print("H", "2", "O", sep=...)`.
- Line 2 must print the three numbers `2026`, `12`, `26` (as numbers, not one string) with a suitable `sep`.
- For line 3, use **two** prints: the first prints `Mixing.....` without ending the line, the second prints `done!`.
---starter
# Line 1: chemical formula
print("H", "2", "O")

# Line 2: today's date from three numbers
print(2026, 12, 26)

# Line 3: two prints that end up on one line
print("Mixing.....")
print("done!")
---tests
# test: Line 1 is "H2O"
assert len(lines) >= 1 and lines[0] == "H2O", f"Line 1 should be 'H2O' but was {lines[0]!r}. Try sep=\"\"."
# test: Line 2 is "2026-12-26"
assert len(lines) >= 2 and lines[1] == "2026-12-26", f"Line 2 should be '2026-12-26' but was {lines[1] if len(lines) > 1 else ''!r}."
# test: Line 3 is "Mixing.....done!"
assert len(lines) >= 3 and lines[2] == "Mixing.....done!", "Line 3 should be 'Mixing.....done!' Use end=\"\" on the first print."
# test: Uses sep= and end= as asked
assert source.count("sep=") >= 2, "Use sep=... in both of the first two prints."
assert "end=" in source, "Use end=... so the first part of line 3 doesn't start a new line."
---hint
`sep=""` means "put nothing between the values".
---hint
For the date, the separator you want is a dash: `sep="-"`.
---hint
`print("Mixing.....", end="")` prints the text but stays on the same line, so the next print continues right after it.
---solution
print("H", "2", "O", sep="")
print(2026, 12, 26, sep="-")
print("Mixing.....", end="")
print("done!")
:::

## Strings are text

A **string** is a piece of text in quotes. You can glue strings together with `+` and repeat them with `*`:

```python
first = "Ada"
last = "Lovelace"
full = first + " " + last
print(full)
print("ha" * 3)
print("=" * 20)
print(len(full), "characters")   # len() counts characters, spaces included
```

:::warn You can't add text and numbers
`"Age: " + 36` is a `TypeError`. Convert the number first with `str(36)`, or use an f-string (below), which does it for you.
:::

## f-strings: the best way to build text

Put an `f` before the quote and you can drop any variable or expression inside `{curly braces}`:

```python
name = "Marie"
year = 1903
print(f"{name} won her first Nobel Prize in {year}.")
print(f"That was {2026 - year} years ago.")
print(f"{name.upper()} has {len(name)} letters.")
```

f-strings can also **format** numbers. Put a colon and a format code after the value:

```python
pi = 3.14159265
price = 7.5
print(f"{pi:.2f}")        # 2 decimal places → 3.14
print(f"{price:.2f}")     # → 7.50
print(f"{1234567:,}")     # thousands separator → 1,234,567
print(f"{0.4567:.1%}")    # percentage → 45.7%
print(f"[{'left':<10}]")  # pad to 10 characters, aligned left
print(f"[{'right':>10}]") # aligned right
print(f"[{'mid':^10}]")   # centred
print(f"[{42:>6.1f}]")    # width 6, 1 decimal
```

## Indexing: picking single characters

Each character has a position number called an **index**. Python counts from **0**. Negative indexes count from the end:

```output
 P   y   t   h   o   n
 0   1   2   3   4   5
-6  -5  -4  -3  -2  -1
```

```python
word = "Python"
print(word[0])    # first character
print(word[5])    # last character
print(word[-1])   # also the last character, easier!
print(word[-2])
```

## Slicing: cutting out pieces

`text[start:stop]` gives the characters from `start` up to, **but not including**, `stop`. Leave out a number to mean "from the beginning" or "to the end". A third number sets the step.

```python
word = "Python"
print(word[0:3])   # 'Pyt'
print(word[2:])    # 'thon'
print(word[:2])    # 'Py'
print(word[::2])   # every 2nd character: 'Pto'
print(word[::-1])  # step backwards: reversed!
```

Strings are **immutable**: you can't change a character in place (`word[0] = "J"` is an error). Instead, build a new string: `"J" + word[1:]`.

## String methods

A **method** is a function that belongs to a value. You call it with a dot. Here are the ones you'll use constantly:

```python
s = "  Hello, Python World!  "
print(s.strip())                  # remove spaces at both ends
print(s.lower())
print(s.upper())
print(s.strip().replace("World", "Lab"))
print(s.count("o"))               # how many times 'o' appears
print(s.find("Python"))           # index where it starts (-1 if not found)
print("python" in s.lower())      # True/False: is it inside?
print("data.csv".endswith(".csv"))
print("hello world".title())
```

`split()` breaks a string into a **list** of pieces, and `join()` glues a list back together:

```python
sentence = "the quick brown fox"
words = sentence.split()           # split on spaces
print(words)
print("-".join(words))
print("2026-12-26".split("-"))     # split on any separator
```

## Special characters

Inside strings, a backslash starts an **escape sequence**: `\n` is a new line and `\t` is a tab. Triple quotes let a string span several lines:

```python
print("Line one\nLine two")
print("Name:\tAda")
print("She said \"hi\"")
poem = """Roses are red,
Violets are blue,
Python is awesome,
And so are you."""
print(poem)
```

:::book
- *Learn Python 3 the Hard Way*: Exercises 6–10 (strings, text, printing, escape sequences)
- *Python for Data Analysis*: Ch. 2, "Strings"
:::

## Exercises

:::exercise code-name | 🕵️ Secret agent code names | 1
Headquarters makes code names like this:

1. the first **3 letters of the last name**, in UPPER case
2. a dash `-`
3. the **first letter of the first name**, in upper case
4. the **total number of letters** in first + last name

So `first = "Ada"`, `last = "Lovelace"` gives `LOV-A11`. Store the result in `code_name` and print `Agent LOV-A11, your mission awaits.`

The checker will test other names too, so build it from the variables.
---starter
first = "Ada"
last = "Lovelace"

code_name = ""   # build it here

print(f"Agent {code_name}, your mission awaits.")
---tests
import re

def rerun(f, l):
    src = re.sub(r"^first\s*=.*$", f"first = {f!r}", source, count=1, flags=re.M)
    src = re.sub(r"^last\s*=.*$", f"last = {l!r}", src, count=1, flags=re.M)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env["code_name"]
# test: Ada Lovelace → LOV-A11
assert code_name == "LOV-A11", f"Expected 'LOV-A11' but got {code_name!r}."
# test: Works for other agents
for f, l, want in [("james", "bond", "BON-J9"), ("Grace", "Hopper", "HOP-G11")]:
    got = rerun(f, l)
    assert got == want, f"For {f} {l} expected {want!r} but got {got!r}. Use slicing, .upper() and len()."
# test: Prints the greeting
assert "Agent LOV-A11, your mission awaits." in output, "Print: Agent LOV-A11, your mission awaits."
---hint
`last[:3]` gives the first three letters. `.upper()` makes them capitals.
---hint
`first[0]` is the first letter. The number has to become text before you can glue it on: `str(len(first) + len(last))`.
---hint
Or use an f-string: `f"{last[:3].upper()}-{first[0].upper()}{len(first) + len(last)}"`
---solution
first = "Ada"
last = "Lovelace"

code_name = f"{last[:3].upper()}-{first[0].upper()}{len(first) + len(last)}"

print(f"Agent {code_name}, your mission awaits.")
:::

:::exercise palindrome | 🔍 Palindrome detective | 2
A **palindrome** reads the same forwards and backwards, like *"racecar"* or *"Never odd or even"* (if you ignore spaces and capital letters).

1. Make `cleaned`: the phrase in lower case with all spaces removed.
2. Make `is_palindrome`: `True` if `cleaned` equals itself reversed, otherwise `False`. Just compare with `==`, no `if` needed!
3. Print: `'Never odd or even' is a palindrome: True`

Use `!r` in an f-string to show the quotes, like `f"{phrase!r}"`.
---starter
phrase = "Never odd or even"

cleaned = phrase
is_palindrome = False

print(f"{phrase!r} is a palindrome: {is_palindrome}")
---tests
import re

def rerun(p):
    src = re.sub(r"^phrase\s*=.*$", f"phrase = {p!r}", source, count=1, flags=re.M)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env["cleaned"], env["is_palindrome"]
# test: cleaned is lower case with no spaces
assert cleaned == "neveroddoreven", f"cleaned should be 'neveroddoreven' but is {cleaned!r}. Use .lower() and .replace(' ', '')."
# test: "Never odd or even" is a palindrome
assert is_palindrome is True, "is_palindrome should be True for this phrase."
# test: "Python" is not a palindrome
assert rerun("Python")[1] is False, "For 'Python', is_palindrome should be False."
# test: "A Santa at NASA" is a palindrome
assert rerun("A Santa at NASA")[1] is True, "For 'A Santa at NASA', is_palindrome should be True."
# test: Prints the verdict
assert "'Never odd or even' is a palindrome: True" in output, "Print the verdict line exactly as shown."
---hint
`phrase.lower().replace(" ", "")`: methods can be chained one after another.
---hint
`cleaned[::-1]` is `cleaned` reversed. `is_palindrome = cleaned == cleaned[::-1]` stores `True` or `False`.
---solution
phrase = "Never odd or even"

cleaned = phrase.lower().replace(" ", "")
is_palindrome = cleaned == cleaned[::-1]

print(f"{phrase!r} is a palindrome: {is_palindrome}")
:::

:::exercise receipt | 🧾 Café receipt printer | 3
The café's receipt printer needs perfectly lined-up columns. Using f-string formatting, print **exactly**:

```output
Coffee        $   3.50
Croissant     $   2.25
Orange juice  $   4.00
----------------------
TOTAL         $   9.75
```

- The item name is padded to **14** characters, aligned left: `{name:<14}`
- Then a `$`
- The price is **7** characters wide, right-aligned, with **2** decimals: `{price:>7.2f}`
- The dashed line is 22 dashes (`"-" * 22`)
- Calculate the total from the three price variables.
---starter
coffee = 3.5
croissant = 2.25
juice = 4

print(f"Coffee ${coffee}")
---tests
expected = [
    "Coffee        $   3.50",
    "Croissant     $   2.25",
    "Orange juice  $   4.00",
    "----------------------",
    "TOTAL         $   9.75",
]
# test: Five lines printed
assert len(lines) == 5, f"Expected 5 lines but got {len(lines)}."
# test: Item lines are aligned
for i in range(3):
    assert lines[i] == expected[i], f"Line {i + 1} should be\n{expected[i]!r}\nbut was\n{lines[i]!r}"
# test: Separator line is 22 dashes
assert lines[3] == expected[3], f"Line 4 should be 22 dashes, got {lines[3]!r}"
# test: Total line is correct
assert lines[4] == expected[4], f"Line 5 should be\n{expected[4]!r}\nbut was\n{lines[4]!r}"
# test: The total is calculated
assert "9.75" not in source, "Don't type 9.75 in: calculate it with coffee + croissant + juice."
---hint
One line looks like `print(f"{'Coffee':<14}${coffee:>7.2f}")`.
---hint
For the total: `total = coffee + croissant + juice`, then format it the same way with the name `'TOTAL'`.
---solution
coffee = 3.5
croissant = 2.25
juice = 4
total = coffee + croissant + juice

print(f"{'Coffee':<14}${coffee:>7.2f}")
print(f"{'Croissant':<14}${croissant:>7.2f}")
print(f"{'Orange juice':<14}${juice:>7.2f}")
print("-" * 22)
print(f"{'TOTAL':<14}${total:>7.2f}")
:::

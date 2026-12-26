## Why write functions?

You've been *calling* functions all along: `print()`, `len()`, `input()`. Now you'll **define** your own. A function is a named, reusable block of code. Write it once, use it many times, and give a complicated idea a simple name.

```python
def greet():
    print("Hello!")
    print("Welcome to Python Lab.")

greet()     # call it
greet()     # and again
```

`def` starts the definition, then comes the name, parentheses and a colon. The indented block is the **body**. Nothing happens until you **call** the function.

## Parameters: giving a function input

```python
def greet(name, excitement=1):
    print(f"Hello, {name}" + "!" * excitement)

greet("Ada")
greet("Grace", 3)
greet(excitement=2, name="Alan")   # keyword arguments: any order
```

`name` is a **parameter**. `excitement=1` gives a **default value**, used when the caller doesn't pass one.

## return: giving a value back

`print` shows a value on screen. `return` **hands a value back** to whoever called the function, so they can store it, combine it, or pass it on. A function stops the moment it hits `return`.

```python
def area(width, height):
    return width * height

kitchen = area(4, 3)
bedroom = area(5, 4)
print("Total floor:", kitchen + bedroom, "m²")
```

:::warn print is not return
A function that only *prints* its result gives back `None`. You can't do maths with it:

```python
def bad_double(x):
    print(x * 2)

def good_double(x):
    return x * 2

result = bad_double(5)      # prints 10, but...
print("bad:", result)       # ...result is None
print("good:", good_double(5) + 1)
```
:::

A function can return several values at once, as a tuple:

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([7, 2, 9, 4])
print(low, high)
```

## Docstrings

A string right under the `def` line documents what the function does. `help()` shows it:

```python
def bmi(weight_kg, height_m):
    """Return the body-mass index, rounded to 1 decimal."""
    return round(weight_kg / height_m ** 2, 1)

print(bmi(70, 1.75))
help(bmi)
```

## Scope: what a function can see

Variables created **inside** a function are **local**: they exist only while it runs. This keeps functions independent of each other.

```python error
def make_secret():
    secret = 42
    return secret

print(make_secret())
print(secret)      # NameError: 'secret' only lived inside the function
```

A function *can read* variables from outside, but relying on that makes code hard to follow. Pass what a function needs as **parameters** and give results back with **return**.

## Functions calling functions

Small functions that each do one job can be combined into bigger ones:

```python
def is_vowel(ch):
    return ch.lower() in "aeiou"

def count_vowels(text):
    total = 0
    for ch in text:
        if is_vowel(ch):
            total += 1
    return total

print(count_vowels("Programming in Python is fun"))
```

:::fun Recursion
A function can even call **itself**. This is called recursion. It needs a *base case* that stops it:

```python
def factorial(n):
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)

print(factorial(5))     # 5 * 4 * 3 * 2 * 1
```
:::

:::book
- *Learn Python 3 the Hard Way*: Exercises 18–21 (names, variables, code, functions; functions can return something)
- *Head First Python*: Chapter 4 (code reuse: functions and modules)
- *Python for Data Analysis*: Ch. 3, "Functions"
:::

## Exercises

:::exercise temperature | 🌡️ Temperature converter | 1
Write two functions:

- `c_to_f(c)` **returns** the temperature in Fahrenheit: F = C × 9/5 + 32
- `f_to_c(f)` **returns** the temperature in Celsius: C = (F − 32) × 5/9

Round both results to 1 decimal. Use `return`, not `print`!
---starter
def c_to_f(c):
    pass   # replace with your code


def f_to_c(f):
    pass


print(c_to_f(100))   # 212.0
print(f_to_c(98.6))  # 37.0
---tests
# test: c_to_f(0) is 32.0
assert c_to_f(0) == 32.0, f"c_to_f(0) should return 32.0, got {c_to_f(0)!r}"
# test: c_to_f works for other values
for c, f in [(100, 212.0), (-40, -40.0), (37, 98.6), (21.5, 70.7)]:
    assert c_to_f(c) == f, f"c_to_f({c}) should return {f}, got {c_to_f(c)!r}"
# test: f_to_c works
for f, c in [(32, 0.0), (212, 100.0), (98.6, 37.0), (0, -17.8)]:
    assert f_to_c(f) == c, f"f_to_c({f}) should return {c}, got {f_to_c(f)!r}"
# test: Round trip
assert f_to_c(c_to_f(25)) == 25.0, "Converting 25 °C to F and back should give 25.0"
---hint
`return round(c * 9 / 5 + 32, 1)`
---hint
The opposite: `return round((f - 32) * 5 / 9, 1)`
---solution
def c_to_f(c):
    return round(c * 9 / 5 + 32, 1)


def f_to_c(f):
    return round((f - 32) * 5 / 9, 1)


print(c_to_f(100))   # 212.0
print(f_to_c(98.6))  # 37.0
:::

:::exercise password-strength | 🔑 Password strength meter | 2
Write `strength(password)` that **returns** `"weak"`, `"medium"` or `"strong"`.

Give the password **1 point** for each of these:

1. at least 8 characters long
2. contains a lowercase letter
3. contains an uppercase letter
4. contains a digit
5. contains a symbol (anything that isn't a letter or digit)

0–2 points → `"weak"`, 3–4 points → `"medium"`, 5 points → `"strong"`.
---starter
def strength(password):
    points = 0
    # add a point for each rule that is met
    return "weak"


print(strength("hello"))         # weak
print(strength("Hello2024"))     # medium
print(strength("C0rrect-Horse")) # strong
---tests
# test: Short, simple passwords are weak
for p in ("hello", "1234", "", "abcdefgh"):
    assert strength(p) == "weak", f"strength({p!r}) should be 'weak', got {strength(p)!r}"
# test: Medium passwords
for p in ("Hello2024", "hello-world-123", "ABCdef12"):
    assert strength(p) == "medium", f"strength({p!r}) should be 'medium', got {strength(p)!r}"
# test: Strong passwords have everything
for p in ("C0rrect-Horse", "Tr0ub4dor&3", "P@ssw0rdX"):
    assert strength(p) == "strong", f"strength({p!r}) should be 'strong', got {strength(p)!r}"
# test: Length alone isn't enough
assert strength("aaaaaaaaaaaaaaaaaaaa") == "weak", "20 lowercase letters only score 2 points → weak"
# test: Returns, doesn't print
assert strength("x") is not None, "strength() must return a value."
---hint
`any(ch.isdigit() for ch in password)` is True if at least one character is a digit. `.islower()`, `.isupper()` and `.isalnum()` work the same way.
---hint
A symbol is a character where `not ch.isalnum()`.
---hint
After adding up the points: `if points == 5: return "strong"`, `elif points >= 3: return "medium"`, else `"weak"`.
---solution
def strength(password):
    points = 0
    if len(password) >= 8:
        points += 1
    if any(ch.islower() for ch in password):
        points += 1
    if any(ch.isupper() for ch in password):
        points += 1
    if any(ch.isdigit() for ch in password):
        points += 1
    if any(not ch.isalnum() for ch in password):
        points += 1

    if points == 5:
        return "strong"
    elif points >= 3:
        return "medium"
    return "weak"


print(strength("hello"))         # weak
print(strength("Hello2024"))     # medium
print(strength("C0rrect-Horse")) # strong
:::

:::exercise ohms-law | ⚡ Ohm's law helper | 2
Ohm's law links voltage, current and resistance: **V = I × R**.

Write `ohms_law(voltage=None, current=None, resistance=None)`. The caller gives **exactly two** of the three as keyword arguments, and the function **returns the missing one**, rounded to 3 decimals.

```output
ohms_law(current=0.5, resistance=10)  →  5.0     (volts)
ohms_law(voltage=9, resistance=330)   →  0.027   (amps)
ohms_law(voltage=12, current=0.4)     →  30.0    (ohms)
```

If the caller doesn't give exactly two values, `return None`.
---starter
def ohms_law(voltage=None, current=None, resistance=None):
    return None


print(ohms_law(current=0.5, resistance=10))
---tests
# test: Finds voltage
assert ohms_law(current=0.5, resistance=10) == 5.0, f"ohms_law(current=0.5, resistance=10) should be 5.0, got {ohms_law(current=0.5, resistance=10)!r}"
# test: Finds current
assert ohms_law(voltage=9, resistance=330) == 0.027, f"ohms_law(voltage=9, resistance=330) should be 0.027, got {ohms_law(voltage=9, resistance=330)!r}"
# test: Finds resistance
assert ohms_law(voltage=12, current=0.4) == 30.0, f"ohms_law(voltage=12, current=0.4) should be 30.0, got {ohms_law(voltage=12, current=0.4)!r}"
# test: Wrong number of values gives None
assert ohms_law(voltage=5) is None, "With only one value, return None."
assert ohms_law(voltage=1, current=2, resistance=3) is None, "With all three values, return None."
assert ohms_law() is None, "With no values, return None."
---hint
Count how many are given: `given = [voltage, current, resistance].count(None)` tells you how many are *missing*. Exactly one should be missing.
---hint
Then `if voltage is None: return round(current * resistance, 3)` and so on for the other two.
---solution
def ohms_law(voltage=None, current=None, resistance=None):
    if [voltage, current, resistance].count(None) != 1:
        return None
    if voltage is None:
        return round(current * resistance, 3)
    if current is None:
        return round(voltage / resistance, 3)
    return round(voltage / current, 3)


print(ohms_law(current=0.5, resistance=10))
:::

:::exercise tictactoe | ❌⭕ Tic-tac-toe referee | 3
Write `winner(board)`. The board is a list of 3 rows, each a list of 3 cells containing `"X"`, `"O"` or `" "` (empty).

Return `"X"` or `"O"` if that player has three in a row: across, down or diagonally. Otherwise return `None`.
---starter
def winner(board):
    return None


board = [
    ["X", "O", " "],
    ["X", "O", " "],
    ["X", " ", "O"],
]
print(winner(board))   # X (left column)
---tests
def B(s):
    return [list(s[0:3]), list(s[3:6]), list(s[6:9])]
# test: Detects a column (X on the left)
assert winner(B("XO XO X O")) == "X", f"Left column of X's: expected 'X', got {winner(B('XO XO X O'))!r}"
# test: Detects rows
assert winner(B("OOOXX X  ")) == "O", "Top row of O's should win."
assert winner(B("XO  O XXX")) == "X", "Bottom row of X's should win."
# test: Detects both diagonals
assert winner(B("X O X O X")) == "X", "Diagonal of X's should win."
assert winner(B("XXO O OX ")) == "O", "Anti-diagonal of O's should win."
# test: No winner returns None
assert winner(B("XOXXOOOXX")) is None, "A full board with no line should return None."
assert winner(B("         ")) is None, "An empty board should return None (three blanks in a row don't count!)."
---hint
Build a list of all 8 possible lines: the 3 rows, the 3 columns `[board[0][c], board[1][c], board[2][c]]`, and the 2 diagonals.
---hint
For each line, if all three cells are the same **and not** `" "`, return that cell.
---solution
def winner(board):
    lines = []
    for i in range(3):
        lines.append(board[i])                                   # rows
        lines.append([board[0][i], board[1][i], board[2][i]])   # columns
    lines.append([board[0][0], board[1][1], board[2][2]])       # diagonal
    lines.append([board[0][2], board[1][1], board[2][0]])       # anti-diagonal

    for a, b, c in lines:
        if a == b == c and a != " ":
            return a
    return None


board = [
    ["X", "O", " "],
    ["X", "O", " "],
    ["X", " ", "O"],
]
print(winner(board))   # X (left column)
:::

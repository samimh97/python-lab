## Writing Python like a native

Code that works is good. Code that is short, clear and uses the language's strengths is **Pythonic**. This chapter collects the idioms experienced Python programmers use every day.

## List comprehensions

The "build a new list in a loop" pattern is so common that Python has a one-line shortcut for it:

```python
# the long way
squares = []
for n in range(1, 6):
    squares.append(n * n)
print(squares)

# the Pythonic way: [expression for item in iterable]
squares = [n * n for n in range(1, 6)]
print(squares)
```

Add an `if` to **filter**:

```python
numbers = [3, 8, 1, 12, 7, 6, 10]
evens = [n for n in numbers if n % 2 == 0]
doubled_big = [n * 2 for n in numbers if n > 5]
words = ["Apple", "kiwi", "Banana", "fig"]
lengths = [len(w) for w in words]
print(evens, doubled_big, lengths)
```

The same idea works for **dictionaries** and **sets**:

```python
words = ["apple", "kiwi", "banana", "fig", "avocado"]
length_of = {w: len(w) for w in words}
first_letters = {w[0] for w in words}
print(length_of)
print(first_letters)
```

:::tip Keep them readable
A comprehension should fit comfortably on one line. If you need nested loops *and* several conditions, a normal `for` loop is clearer.
:::

## enumerate and zip

`enumerate()` gives you the position **and** the item. `zip()` walks through several sequences **side by side**:

```python
names = ["Ana", "Ben", "Chen"]
scores = [88, 92, 79]

for i, name in enumerate(names, start=1):
    print(i, name)

for name, score in zip(names, scores):
    print(f"{name}: {score}")

lookup = dict(zip(names, scores))      # pair them into a dict
print(lookup)
```

## Sorting with key functions

`sorted()` and `max()` / `min()` accept a `key`: a function that says **what to compare**:

```python
words = ["banana", "Kiwi", "apple", "Fig"]
print(sorted(words))                      # capitals sort first!
print(sorted(words, key=str.lower))       # case-insensitive
print(sorted(words, key=len))             # by length
print(max(words, key=len))

people = [("Ana", 31), ("Ben", 25), ("Chen", 35)]
print(sorted(people, key=lambda p: p[1]))  # by age
```

## lambda: tiny anonymous functions

`lambda args: expression` makes a small function without a name. It's handy as a `key` or for quick one-off jobs:

```python
square = lambda x: x ** 2
print(square(7))

points = [(3, 4), (1, 1), (0, 5)]
print(sorted(points, key=lambda p: p[0] ** 2 + p[1] ** 2))   # closest to origin first

print(list(map(lambda c: c * 9 / 5 + 32, [0, 37, 100])))     # apply to each
print(list(filter(lambda n: n % 3 == 0, range(20))))         # keep matches
```

## any() and all()

```python
temps = [21.5, 22.0, 35.2, 21.8]
print(any(t > 30 for t in temps))   # is ANY reading too hot?
print(all(t > 20 for t in temps))   # are ALL readings warm?
```

## Unpacking with `*`

```python
first, *middle, last = [1, 2, 3, 4, 5]
print(first, middle, last)

def total(*numbers):         # accept any number of arguments
    return sum(numbers)
print(total(1, 2, 3, 4))

coords = [3, 4]
print(*coords)               # spread a list into separate arguments
```

## Generators: values on demand

A function with `yield` instead of `return` is a **generator**. It produces values **one at a time**, pausing in between. This means it can even describe infinite sequences without running out of memory:

```python
def countdown(n):
    while n > 0:
        yield n
        n -= 1

for x in countdown(3):
    print(x)

gen = countdown(2)
print(next(gen), next(gen))
```

A **generator expression** looks like a list comprehension with round brackets. It doesn't build a list in memory:

```python
total = sum(n * n for n in range(1_000_000))
print(total)

import itertools
evens = (n for n in itertools.count() if n % 2 == 0)   # infinite!
print(list(itertools.islice(evens, 5)))                # take the first 5
```

:::book
- *Head First Python*: Chapter 13 (advanced iteration: comprehensions and generators)
- *Python for Data Analysis*: Ch. 3, "List, Set, and Dictionary Comprehensions", "Anonymous (Lambda) Functions", "Generators"
:::

## Exercises

:::exercise comprehension-gym | 🏋️ Comprehension gym | 1
Rewrite each of these using a **single comprehension** (one line each):

1. `cubes`: the cubes of the numbers 1 to 10 (`[1, 8, 27, ..., 1000]`)
2. `long_words`: the words in `words` with **more than 4** letters, in UPPER case
3. `initials`: a **set** of the first letters of all the words, lower case
4. `word_lengths`: a **dict** of word → length, for all the words
---starter
words = ["Python", "is", "a", "fun", "language", "for", "data", "science"]

cubes = []
long_words = []
initials = set()
word_lengths = {}
---tests
# test: cubes
assert cubes == [n ** 3 for n in range(1, 11)], f"cubes should be [1, 8, 27, ..., 1000], got {cubes}"
# test: long_words
assert long_words == ["PYTHON", "LANGUAGE", "SCIENCE"], f"long_words should be ['PYTHON', 'LANGUAGE', 'SCIENCE'], got {long_words}"
# test: initials
assert initials == {"p", "i", "a", "f", "l", "d", "s"}, f"initials is {initials}"
# test: word_lengths
assert word_lengths == {w: len(w) for w in words}, f"word_lengths is {word_lengths}"
# test: Uses comprehensions, not loops
assert source.count("for") >= 4 and "append" not in source, "Use one comprehension per variable (no .append)."
---hint
`[n ** 3 for n in range(1, 11)]`
---hint
`[w.upper() for w in words if len(w) > 4]`
---hint
Sets use `{...}` with a single expression; dicts use `{key: value for ...}`.
---solution
words = ["Python", "is", "a", "fun", "language", "for", "data", "science"]

cubes = [n ** 3 for n in range(1, 11)]
long_words = [w.upper() for w in words if len(w) > 4]
initials = {w[0].lower() for w in words}
word_lengths = {w: len(w) for w in words}
:::

:::exercise race-results | 🏁 Race results board | 2
Each racer is a tuple `(name, laps_completed, total_time_seconds)`. Rank them like a real race:

- **more laps** is better
- among racers with the same laps, **less time** is better

Make:

- `ranking`: the list of **names** in finishing order
- `podium`: a string like `"1. Lena, 2. Kofi, 3. Ana"` for the top three (use `enumerate` and `join`)
- `fastest_lap`: the name with the best average time per lap (time ÷ laps)
---starter
racers = [
    ("Ana", 10, 655.2),
    ("Kofi", 10, 649.8),
    ("Lena", 11, 720.5),
    ("Raj", 9, 580.0),
    ("Sofia", 10, 660.5),
]

ranking = []
podium = ""
fastest_lap = ""

print(podium)
---tests
# test: Ranking by laps, then time
assert ranking == ["Lena", "Kofi", "Ana", "Sofia", "Raj"], f"ranking should be ['Lena', 'Kofi', 'Ana', 'Sofia', 'Raj'], got {ranking}"
# test: Podium string
assert podium == "1. Lena, 2. Kofi, 3. Ana", f"podium should be '1. Lena, 2. Kofi, 3. Ana', got {podium!r}"
# test: Fastest average lap
assert fastest_lap == "Raj", f"fastest_lap should be 'Raj' (64.4 s per lap: last place, but the quickest laps!), got {fastest_lap!r}"
# test: Uses a key function
assert "key=" in source, "Use sorted(..., key=...) or max/min with key=."
---hint
Sort with a key that returns a tuple: `key=lambda r: (-r[1], r[2])`. The minus sign makes "more laps" come first.
---hint
`", ".join(f"{i}. {name}" for i, name in enumerate(ranking[:3], start=1))`
---hint
`min(racers, key=lambda r: r[2] / r[1])[0]`
---solution
racers = [
    ("Ana", 10, 655.2),
    ("Kofi", 10, 649.8),
    ("Lena", 11, 720.5),
    ("Raj", 9, 580.0),
    ("Sofia", 10, 660.5),
]

ranking = [name for name, laps, time in sorted(racers, key=lambda r: (-r[1], r[2]))]
podium = ", ".join(f"{i}. {name}" for i, name in enumerate(ranking[:3], start=1))
fastest_lap = min(racers, key=lambda r: r[2] / r[1])[0]

print(podium)
:::

:::exercise fibonacci-gen | 🐚 The Fibonacci generator | 2
The Fibonacci sequence starts `0, 1` and each next number is the sum of the previous two: `0, 1, 1, 2, 3, 5, 8, 13, …`. It shows up in sunflowers, pine cones and snail shells.

1. Write a **generator** `fibonacci()` that yields the sequence **forever**
2. Write `first_n(n)` that returns a **list** of the first `n` Fibonacci numbers, using your generator
3. Store in `first_big` the first Fibonacci number greater than 1,000,000
---starter
def fibonacci():
    yield 0


def first_n(n):
    return []


first_big = 0
print(first_n(10))
---tests
import types, itertools
# test: fibonacci() is a generator
g = fibonacci()
assert isinstance(g, types.GeneratorType), "fibonacci() should use yield, making it a generator."
# test: Yields the right sequence
assert list(itertools.islice(fibonacci(), 12)) == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89], "The first 12 numbers should be 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89"
# test: It goes on forever
assert list(itertools.islice(fibonacci(), 100, 101)) == [354224848179261915075], "The 101st value is wrong. Does your generator keep going?"
# test: first_n
assert first_n(10) == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34] and first_n(0) == [], f"first_n(10) gave {first_n(10)}"
# test: First number over a million
assert first_big == 1346269, f"first_big should be 1346269, got {first_big}"
---hint
Inside `fibonacci()`: `a, b = 0, 1` then `while True: yield a` and `a, b = b, a + b`.
---hint
`first_n` can use `itertools.islice(fibonacci(), n)` or a `for` loop with `zip(range(n), fibonacci())`.
---hint
`first_big`: loop over `fibonacci()` and `break` when a number is over 1,000,000. Or `next(f for f in fibonacci() if f > 1_000_000)`.
---solution
import itertools


def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b


def first_n(n):
    return list(itertools.islice(fibonacci(), n))


first_big = next(f for f in fibonacci() if f > 1_000_000)
print(first_n(10))
:::

:::exercise transpose | 🔄 Spreadsheet flipper | 2
A spreadsheet is stored as a list of **rows**. Write:

- `transpose(table)` that returns the table flipped so rows become columns, as a list of **lists**. Use `zip(*table)`!
- `column_totals(table)` that returns a list with the sum of each column, skipping the header row (the first row contains text)

```output
[["day", "temp", "rain"],        →   [["day", "Mon", "Tue"],
 ["Mon", 18, 2],                      ["temp", 18, 21],
 ["Tue", 21, 0]]                      ["rain", 2, 0]]
```
---starter
def transpose(table):
    return table


def column_totals(table):
    return []


weather = [["day", "temp", "rain"], ["Mon", 18, 2], ["Tue", 21, 0], ["Wed", 15, 7]]
print(transpose(weather))
print(column_totals([["a", "b"], [1, 2], [3, 4]]))   # [4, 6]
---tests
weather = [["day", "temp", "rain"], ["Mon", 18, 2], ["Tue", 21, 0], ["Wed", 15, 7]]
# test: Transposes a table
assert transpose(weather) == [["day", "Mon", "Tue", "Wed"], ["temp", 18, 21, 15], ["rain", 2, 0, 7]], f"Got {transpose(weather)}"
# test: Returns lists, not tuples
assert all(isinstance(r, list) for r in transpose([[1, 2], [3, 4]])), "Each row should be a list. Wrap zip's tuples with list()."
# test: Transposing twice gives the original
m = [[1, 2, 3], [4, 5, 6]]
assert transpose(transpose(m)) == m, "transpose(transpose(m)) should give m back."
# test: Column totals skip the header
assert column_totals([["a", "b"], [1, 2], [3, 4]]) == [4, 6], f"Got {column_totals([['a', 'b'], [1, 2], [3, 4]])}"
assert column_totals([["x"], [5]]) == [5], "A one-column table should work too."
---hint
`zip(*table)` passes each row as a separate argument, so zip groups the first items, the second items, and so on.
---hint
`[list(col) for col in zip(*table)]`
---hint
`column_totals`: `[sum(col) for col in zip(*table[1:])]`
---solution
def transpose(table):
    return [list(col) for col in zip(*table)]


def column_totals(table):
    return [sum(col) for col in zip(*table[1:])]


weather = [["day", "temp", "rain"], ["Mon", 18, 2], ["Tue", 21, 0], ["Wed", 15, 7]]
print(transpose(weather))
print(column_totals([["a", "b"], [1, 2], [3, 4]]))   # [4, 6]
:::

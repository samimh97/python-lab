## A list holds many values

A **list** is an ordered collection of values in square brackets, separated by commas. It can hold anything: numbers, strings, even other lists.

```python
planets = ["Mercury", "Venus", "Earth", "Mars"]
temps = [21.5, 23.1, 19.8]
mixed = [1, "two", 3.0, True]
empty = []
print(planets)
print(len(planets), "planets")
```

Indexing and slicing work exactly like they do with strings:

```python
planets = ["Mercury", "Venus", "Earth", "Mars", "Jupiter"]
print(planets[0])      # first
print(planets[-1])     # last
print(planets[1:3])    # a slice is a new list
print(planets[::-1])   # reversed copy
print("Earth" in planets)
print(planets.index("Mars"))   # position of an item
```

## Lists can change

Unlike strings, lists are **mutable**: you can change them in place.

```python
shopping = ["milk", "eggs"]
shopping.append("bread")          # add to the end
shopping.insert(0, "coffee")      # insert at a position
shopping.extend(["apples", "rice"])  # add several
print(shopping)

shopping[1] = "oat milk"          # replace an item
shopping.remove("eggs")           # remove by value (the first match)
last = shopping.pop()             # remove AND return the last item
first = shopping.pop(0)           # ...or the item at a position
print(shopping)
print("popped:", last, "and", first)
```

## Sorting and summarising

```python
scores = [72, 95, 58, 88, 95, 61]
print(sorted(scores))                  # a NEW sorted list
print(sorted(scores, reverse=True))
print(scores)                          # unchanged
scores.sort()                          # sorts the list ITSELF
print(scores)
print(min(scores), max(scores), sum(scores))
print("average:", sum(scores) / len(scores))
print(scores.count(95), "people scored 95")
```

:::tip sorted() vs .sort()
`sorted(x)` gives you a **new** list and leaves `x` alone. `x.sort()` changes `x` itself and returns `None`. A classic bug is `x = x.sort()`, which throws your list away!
:::

## Looping over lists

```python
groceries = ["apples", "bread", "cheese"]
for item in groceries:
    print("-", item)

# enumerate() gives you the position AND the item
for i, item in enumerate(groceries, start=1):
    print(f"{i}. {item}")
```

Building a new list with a loop is extremely common:

```python
celsius = [0, 12.5, 25, 37, 100]
fahrenheit = []
for c in celsius:
    fahrenheit.append(c * 9 / 5 + 32)
print(fahrenheit)
```

## What looks like a copy, but isn't

This one surprises everybody once. `=` does **not** copy a list. It gives the *same* list a second name:

```python
first = [1, 2, 3]
second = first          # NOT a copy: two names, one list
second.append(4)
print("first:", first)  # first changed too!

third = first.copy()    # a real copy (first[:] works too)
third.append(99)
print("first:", first)
print("third:", third)
```

## Lists of lists

A list can contain lists, which is great for grids and tables:

```python
grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
]
print(grid[1])       # the middle row
print(grid[1][2])    # row 1, column 2 → 6
for row in grid:
    print(sum(row))
```

:::book
- *Head First Python*: Chapter 2 (list data: append, extend, insert, remove, pop, copying, slicing)
- *Learn Python 3 the Hard Way*: Exercises 32, 34 and 38 (loops and lists, accessing and doing things to lists)
- *Python for Data Analysis*: Ch. 3, "List"
:::

## Exercises

:::exercise playlist | 🎵 Party playlist DJ | 1
You're the DJ. Starting from the playlist below, do these steps **in order**, using list methods:

1. `append` the song `"Dancing Queen"` to the end
2. `insert` `"Happy"` at the very **start**
3. `remove` `"Baby Shark"` (nobody wants that)
4. `pop` the **last** song and store it in `now_playing`
5. Store the number of songs left in `songs_left`
---starter
playlist = ["Uptown Funk", "Baby Shark", "Hey Ya!", "Shake It Off"]

now_playing = None
songs_left = 0

print("Now playing:", now_playing)
print(songs_left, "songs left:", playlist)
---tests
# test: Final playlist is correct
assert playlist == ["Happy", "Uptown Funk", "Hey Ya!", "Shake It Off"], f"playlist should be ['Happy', 'Uptown Funk', 'Hey Ya!', 'Shake It Off'] but is {playlist}"
# test: now_playing is the popped song
assert now_playing == "Dancing Queen", f"now_playing should be 'Dancing Queen' (the last song after appending), got {now_playing!r}"
# test: songs_left is calculated
assert songs_left == 4, f"songs_left should be 4, got {songs_left}"
assert "len(" in source, "Use len() to count the songs."
# test: Uses list methods
for m in ("append(", "insert(", "remove(", "pop("):
    assert m in source, f"Use .{m[:-1]}() as asked."
---hint
`playlist.insert(0, "Happy")` puts a song at position 0, the start.
---hint
`now_playing = playlist.pop()` removes the last song *and* gives it back to you.
---solution
playlist = ["Uptown Funk", "Baby Shark", "Hey Ya!", "Shake It Off"]

playlist.append("Dancing Queen")
playlist.insert(0, "Happy")
playlist.remove("Baby Shark")
now_playing = playlist.pop()
songs_left = len(playlist)

print("Now playing:", now_playing)
print(songs_left, "songs left:", playlist)
:::

:::exercise peak-finder | 🌈 Spectrum peak finder | 2
A spectrometer measured light **intensity** at different **wavelengths** (nm). The two lists line up: `intensities[i]` was measured at `wavelengths[i]`.

Find:

- `peak_intensity`: the highest intensity
- `peak_wavelength`: the wavelength where that peak happens (hint: `.index()`)
- `mean_intensity`: the average intensity, rounded to 1 decimal
- `bright`: a list of the wavelengths whose intensity is **above** the mean (in the original order)

Then print `Peak: 520 nm (intensity 980)`. The checker also tries a different spectrum.
---starter
wavelengths = [450, 470, 490, 500, 510, 520, 530, 550, 570, 600]
intensities = [120, 180, 410, 690, 870, 980, 860, 520, 240, 100]

peak_intensity = 0
peak_wavelength = 0
mean_intensity = 0
bright = []

print(f"Peak: {peak_wavelength} nm (intensity {peak_intensity})")
---tests
import re

def rerun(w, i):
    src = re.sub(r"^wavelengths\s*=.*$", f"wavelengths = {w}", source, count=1, flags=re.M)
    src = re.sub(r"^intensities\s*=.*$", f"intensities = {i}", src, count=1, flags=re.M)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env
# test: Finds the peak intensity
assert peak_intensity == 980, f"peak_intensity should be 980, got {peak_intensity}"
# test: Finds the peak wavelength
assert peak_wavelength == 520, f"peak_wavelength should be 520, got {peak_wavelength}"
# test: Mean intensity rounded to 1 decimal
assert mean_intensity == 497.0, f"mean_intensity should be 497.0, got {mean_intensity}"
# test: Lists the bright wavelengths
assert bright == [500, 510, 520, 530, 550], f"bright should be [500, 510, 520, 530, 550], got {bright}"
# test: Works on a different spectrum
env = rerun([600, 610, 620, 630], [5, 40, 12, 3])
assert env["peak_wavelength"] == 610 and env["peak_intensity"] == 40, "On a different spectrum, the peak should be 40 at 610 nm."
assert env["mean_intensity"] == 15.0 and env["bright"] == [610], f"mean should be 15.0 and bright [610]; got {env['mean_intensity']} and {env['bright']}"
# test: Prints the peak
assert "Peak: 520 nm (intensity 980)" in output, "Print: Peak: 520 nm (intensity 980)"
---hint
`max(intensities)` gives the highest value. `intensities.index(that_value)` tells you *where* it is, and the same position in `wavelengths` is your answer.
---hint
`round(sum(intensities) / len(intensities), 1)` for the mean.
---hint
For `bright`, loop over the positions: `for i in range(len(intensities)):` and `append` `wavelengths[i]` when `intensities[i] > mean_intensity`.
---solution
wavelengths = [450, 470, 490, 500, 510, 520, 530, 550, 570, 600]
intensities = [120, 180, 410, 690, 870, 980, 860, 520, 240, 100]

peak_intensity = max(intensities)
peak_wavelength = wavelengths[intensities.index(peak_intensity)]
mean_intensity = round(sum(intensities) / len(intensities), 1)
bright = []
for i in range(len(intensities)):
    if intensities[i] > mean_intensity:
        bright.append(wavelengths[i])

print(f"Peak: {peak_wavelength} nm (intensity {peak_intensity})")
:::

:::exercise leaderboard | 🏆 Arcade high scores | 2
The arcade's machine keeps every score ever played. Produce the leaderboard:

- `top3`: the three highest scores, highest first
- `unique_count`: how many **different** scores there are
- `average`: the mean score, rounded to 1 decimal
- `above`: how many scores are strictly above the average

Don't change the original `scores` list (the checker looks!).
---starter
scores = [420, 1250, 980, 1250, 330, 870, 1500, 610, 980, 45]

top3 = []
unique_count = 0
average = 0
above = 0

print("Top 3:", top3)
---tests
original = [420, 1250, 980, 1250, 330, 870, 1500, 610, 980, 45]
# test: Top 3 scores, highest first
assert top3 == [1500, 1250, 1250], f"top3 should be [1500, 1250, 1250], got {top3}"
# test: Counts unique scores
assert unique_count == 8, f"There are 8 different scores, got {unique_count}"
# test: Average rounded to 1 decimal
assert average == 823.5, f"average should be 823.5, got {average}"
# test: Counts scores above average
assert above == 6, f"6 scores are above the average, got {above}"
# test: The original list is unchanged
assert scores == original, "Don't change `scores` itself: use sorted() instead of .sort()."
---hint
`sorted(scores, reverse=True)[:3]` gives a new list's first three items.
---hint
For unique scores, build a new list and only `append` a score if it is `not in` the new list yet. (Next chapter shows a one-word shortcut: `set`.)
---hint
For `above`, loop over the scores and count the ones `> average`.
---solution
scores = [420, 1250, 980, 1250, 330, 870, 1500, 610, 980, 45]

top3 = sorted(scores, reverse=True)[:3]

unique = []
for s in scores:
    if s not in unique:
        unique.append(s)
unique_count = len(unique)

average = round(sum(scores) / len(scores), 1)

above = 0
for s in scores:
    if s > average:
        above += 1

print("Top 3:", top3)
:::

## Dictionaries: look things up by name

A list finds things by **position**. A **dictionary** (`dict`) finds things by a **key** that you choose, like a word in a real dictionary that leads you to its definition. Keys map to values with a colon:

```python
capitals = {"France": "Paris", "Japan": "Tokyo", "Kenya": "Nairobi"}
print(capitals["Japan"])
capitals["Brazil"] = "Brasília"      # add a new key
capitals["France"] = "PARIS"         # replace a value
del capitals["Kenya"]                # remove a key
print(capitals)
print(len(capitals), "countries")
print("Japan" in capitals)           # 'in' checks the KEYS
```

Asking for a key that doesn't exist is a `KeyError`. `.get()` is the polite way to ask: it returns `None`, or a default you choose, instead of crashing:

```python
stock = {"apples": 12, "pears": 0}
print(stock.get("bananas"))
print(stock.get("bananas", 0))
```

### Looping over a dictionary

```python
person = {"name": "Ada", "born": 1815, "job": "mathematician"}
for key in person:                  # keys
    print(key)
for key, value in person.items():   # keys and values together
    print(f"{key:>5}: {value}")
print(list(person.keys()))
print(list(person.values()))
```

### The counting pattern

Counting how often things appear is one of the most useful dictionary tricks:

```python
votes = ["cat", "dog", "cat", "fish", "dog", "cat"]
counts = {}
for v in votes:
    counts[v] = counts.get(v, 0) + 1
print(counts)
winner = max(counts, key=counts.get)   # the key with the biggest value
print("Winner:", winner)
```

Values can be anything, including lists and other dictionaries:

```python
lab = {
    "sample_A": {"temp": 25.0, "readings": [1.2, 1.3, 1.1]},
    "sample_B": {"temp": 37.5, "readings": [2.0, 2.4]},
}
print(lab["sample_B"]["temp"])
print(sum(lab["sample_A"]["readings"]))
```

## Tuples: fixed little packages

A **tuple** is like a list that can't be changed (it's *immutable*). Use round brackets. Tuples are perfect for values that belong together, like coordinates:

```python
point = (3, 4)
print(point[0], point[1])

x, y = point            # "unpacking" into variables
print(f"x={x}, y={y}")

a, b = 1, 2
a, b = b, a             # the famous one-line swap
print(a, b)
```

## Sets: unique items only

A **set** keeps each value only once and has no order. It's great for removing duplicates and comparing groups:

```python
colours = {"red", "green", "blue", "red", "red"}
print(colours)                     # duplicates vanish
print(len(set([1, 1, 2, 3, 3, 3])))

python_fans = {"Ana", "Ben", "Chen", "Dee"}
js_fans = {"Chen", "Dee", "Eli"}
print(python_fans & js_fans)       # in both (intersection)
print(python_fans | js_fans)       # in either (union)
print(python_fans - js_fans)       # only Python fans (difference)
```

:::tip Which one do I use?
- **list**: an ordered sequence you'll change (a to-do list)
- **tuple**: a fixed group of related values (a coordinate, an RGB colour)
- **dict**: look up values by a key (a phone book)
- **set**: unique items and fast "is it in there?" checks (visited web pages)
:::

:::book
- *Head First Python*: Chapter 3 (structured data: dictionaries, sets and tuples)
- *Learn Python 3 the Hard Way*: Exercise 39 (dictionaries, oh lovely dictionaries)
- *Python for Data Analysis*: Ch. 3, "Tuple", "Dictionary", "Set"
:::

## Exercises

:::exercise word-count | 📚 Word frequency detective | 2
Count how often each word appears in `text`.

1. Make everything lower case and remove the punctuation `,` `.` `!`
2. Split into words and count them in a dictionary `counts` (word → number)
3. Find `top_word`, the most frequent word, and `unique_words`, the number of different words

For the starter text, `counts["the"]` should be 4.
---starter
text = "The cat sat on the mat. The dog sat on the log! A cat, a dog."

counts = {}
top_word = ""
unique_words = 0

print(counts)
print("Most common:", top_word)
---tests
import re

def rerun(t):
    src = re.sub(r"^text\s*=.*$", f"text = {t!r}", source, count=1, flags=re.M)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env
# test: Counts "the" 4 times (case-insensitive)
assert counts.get("the") == 4, f"counts['the'] should be 4, got {counts.get('the')}"
# test: Punctuation is removed
assert "mat" in counts and "cat" in counts and counts["cat"] == 2, f"'mat.' and 'cat,' should be counted as 'mat' and 'cat'. counts = {counts}"
assert not any(ch in w for w in counts for ch in ",.!"), "Some words still contain punctuation."
# test: Finds the top word
assert top_word == "the", f"top_word should be 'the', got {top_word!r}"
# test: Counts unique words
assert unique_words == 8, f"There are 8 different words, got {unique_words}"
# test: Works on other text
env = rerun("Spam, spam, spam! Eggs and spam.")
assert env["counts"] == {"spam": 4, "eggs": 1, "and": 1} and env["top_word"] == "spam", f"For 'Spam, spam, spam! Eggs and spam.' got counts={env['counts']}"
---hint
`.replace(",", "")` removes commas. Chain it for each punctuation mark, then `.lower().split()`.
---hint
Counting: `counts[w] = counts.get(w, 0) + 1` inside a loop over the words.
---hint
`max(counts, key=counts.get)` gives the key with the largest count, and `len(counts)` gives the number of keys.
---solution
text = "The cat sat on the mat. The dog sat on the log! A cat, a dog."

clean = text.lower().replace(",", "").replace(".", "").replace("!", "")
counts = {}
for w in clean.split():
    counts[w] = counts.get(w, 0) + 1
top_word = max(counts, key=counts.get)
unique_words = len(counts)

print(counts)
print("Most common:", top_word)
:::

:::exercise molar-mass | ⚗️ Molar mass calculator | 2
Chemists describe a molecule by how many atoms of each element it has. Water, H₂O, is `{"H": 2, "O": 1}`.

Using the `atomic_mass` dictionary, calculate:

- `water`: the molar mass of H₂O
- `co2`: the molar mass of CO₂
- `glucose`: the molar mass of glucose, C₆H₁₂O₆

Round each to **3 decimals**. Write the calculation **once** in a loop and reuse it for each formula: the checker gives the loop a new molecule too.
---starter
atomic_mass = {"H": 1.008, "C": 12.011, "N": 14.007, "O": 15.999, "Na": 22.990, "Cl": 35.45}

formulas = {
    "water": {"H": 2, "O": 1},
    "co2": {"C": 1, "O": 2},
    "glucose": {"C": 6, "H": 12, "O": 6},
}

masses = {}
# for each name, formula in formulas.items(): add up atomic_mass[element] * count

water = masses.get("water")
co2 = masses.get("co2")
glucose = masses.get("glucose")
print(masses)
---tests
import re

def rerun(extra):
    src = source.replace('"glucose": {"C": 6, "H": 12, "O": 6},', '"glucose": {"C": 6, "H": 12, "O": 6},\n    "salt": ' + extra + ',', 1)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env["masses"]
# test: Water is 18.015 g/mol
assert water == 18.015, f"water should be 18.015, got {water}"
# test: CO₂ is 44.009 g/mol
assert co2 == 44.009, f"co2 should be 44.009, got {co2}"
# test: Glucose is 180.156 g/mol
assert glucose == 180.156, f"glucose should be 180.156, got {glucose}"
# test: The loop handles a new molecule (NaCl)
m = rerun('{"Na": 1, "Cl": 1}')
assert m.get("salt") == 58.44, f"Adding salt {{'Na': 1, 'Cl': 1}} to formulas should give 58.44, got {m.get('salt')}. Compute masses in a loop over formulas."
---hint
Loop over the formulas: `for name, formula in formulas.items():`
---hint
Inside, start `total = 0` and loop over the atoms: `for element, count in formula.items(): total += atomic_mass[element] * count`
---hint
After the inner loop: `masses[name] = round(total, 3)`
---solution
atomic_mass = {"H": 1.008, "C": 12.011, "N": 14.007, "O": 15.999, "Na": 22.990, "Cl": 35.45}

formulas = {
    "water": {"H": 2, "O": 1},
    "co2": {"C": 1, "O": 2},
    "glucose": {"C": 6, "H": 12, "O": 6},
}

masses = {}
for name, formula in formulas.items():
    total = 0
    for element, count in formula.items():
        total += atomic_mass[element] * count
    masses[name] = round(total, 3)

water = masses.get("water")
co2 = masses.get("co2")
glucose = masses.get("glucose")
print(masses)
:::

:::exercise guest-list | 🎉 Merging two party guest lists | 1
You and your roommate each wrote a guest list for a joint party. Use **sets** to find:

- `both`: people on **both** lists
- `everyone`: everyone invited by at least one of you (no duplicates)
- `only_mine`: people only on **your** list
- `headcount`: the total number of different people invited
---starter
my_list = ["Ana", "Ben", "Chen", "Dee", "Ana", "Farah"]
roommate_list = ["Chen", "Eli", "Dee", "Gus", "Eli"]

both = set()
everyone = set()
only_mine = set()
headcount = 0

print("Both invited:", both)
---tests
# test: People on both lists
assert both == {"Chen", "Dee"}, f"both should be {{'Chen', 'Dee'}}, got {both}"
# test: Everyone, without duplicates
assert everyone == {"Ana", "Ben", "Chen", "Dee", "Farah", "Eli", "Gus"}, f"everyone is wrong: {everyone}"
# test: Only on my list
assert only_mine == {"Ana", "Ben", "Farah"}, f"only_mine should be {{'Ana', 'Ben', 'Farah'}}, got {only_mine}"
# test: Headcount
assert headcount == 7, f"headcount should be 7, got {headcount}"
# test: Uses set operations
assert isinstance(both, set) and isinstance(everyone, set), "Make both and everyone sets."
---hint
Turn the lists into sets first: `mine = set(my_list)`.
---hint
`&` is "in both", `|` is "in either", `-` is "in the first but not the second".
---solution
my_list = ["Ana", "Ben", "Chen", "Dee", "Ana", "Farah"]
roommate_list = ["Chen", "Eli", "Dee", "Gus", "Eli"]

mine = set(my_list)
theirs = set(roommate_list)
both = mine & theirs
everyone = mine | theirs
only_mine = mine - theirs
headcount = len(everyone)

print("Both invited:", both)
:::

:::exercise inventory | 🎒 Adventurer's inventory | 2
Your game hero has an `inventory` (item → how many). After a battle they pick up `loot`, a list of items (some repeated).

1. Add every piece of loot to the inventory (new items start at 1)
2. The hero then **drinks 2 potions**: subtract 2 from `"potion"`
3. Remove any item whose count is now **0** from the dictionary
4. Calculate `total_items`, the sum of all counts
5. Make `item_names`, a **sorted list** of the item names
---starter
inventory = {"sword": 1, "potion": 2, "gold coin": 15}
loot = ["gold coin", "gold coin", "ruby", "gold coin", "dragon scale", "ruby"]

total_items = 0
item_names = []

print(inventory)
---tests
# test: Loot is added
assert inventory.get("gold coin") == 18 and inventory.get("ruby") == 2 and inventory.get("dragon scale") == 1, f"After the loot: gold coin 18, ruby 2, dragon scale 1. Got {inventory}"
# test: Potions are used up and removed
assert "potion" not in inventory, f"The potion count reached 0, so 'potion' should be removed. Got {inventory}"
# test: Total item count
assert total_items == 22, f"total_items should be 22, got {total_items}"
# test: Sorted item names
assert item_names == ["dragon scale", "gold coin", "ruby", "sword"], f"item_names should be sorted: got {item_names}"
---hint
`for item in loot: inventory[item] = inventory.get(item, 0) + 1`
---hint
To remove an item: `del inventory["potion"]`, but only `if inventory["potion"] == 0`.
---hint
`sum(inventory.values())` and `sorted(inventory)` (sorting a dict gives its sorted keys).
---solution
inventory = {"sword": 1, "potion": 2, "gold coin": 15}
loot = ["gold coin", "gold coin", "ruby", "gold coin", "dragon scale", "ruby"]

for item in loot:
    inventory[item] = inventory.get(item, 0) + 1
inventory["potion"] -= 2
if inventory["potion"] == 0:
    del inventory["potion"]

total_items = sum(inventory.values())
item_names = sorted(inventory)

print(inventory)
:::

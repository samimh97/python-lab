## Batteries included

Python ships with a huge **standard library**: hundreds of **modules** full of ready-made tools. A module is just a Python file with functions, classes and variables you can use after you `import` it. Python's motto is *"batteries included"*.

```python
import math

print(math.pi)
print(math.sqrt(144))
print(math.ceil(4.1), math.floor(4.9))   # round up / down
print(math.log10(1000), math.log(math.e))
print(math.hypot(3, 4))                   # length of the hypotenuse
print(math.degrees(math.pi), math.radians(180))
```

There are three ways to import:

```python
import math                      # use as math.sqrt(...)
from math import sqrt, pi        # use as sqrt(...) directly
import statistics as st          # a shorter nickname

print(math.sqrt(2), sqrt(2), pi)
print(st.mean([1, 2, 3, 4]))
```

Curious what's inside a module? `dir()` lists its contents:

```python
import random
print([name for name in dir(random) if not name.startswith("_")])   # a "list comprehension": Chapter 13
```

## random: dice, shuffles and surprises

```python
import random

print(random.randint(1, 6))          # a dice roll: 1 to 6 inclusive
print(random.random())               # a float between 0 and 1
print(random.choice(["rock", "paper", "scissors"]))
cards = ["A", "K", "Q", "J", "10"]
random.shuffle(cards)                # shuffles the list in place
print(cards)
print(random.sample(range(1, 50), 6))  # 6 different lottery numbers
```

Computers can't make truly random numbers: they generate *pseudo-random* sequences from a starting **seed**. Set the seed and you get the same "random" numbers every time, which is great for reproducible experiments:

```python
import random
random.seed(7)
print([random.randint(1, 100) for _ in range(5)])   # 5 random numbers
random.seed(7)
print([random.randint(1, 100) for _ in range(5)])   # identical!
```

## datetime: dates and times

```python
from datetime import date, datetime, timedelta

launch = date(1969, 7, 16)
landing = date(1969, 7, 20)
print(landing - launch)                  # a timedelta
print((landing - launch).days, "days")
print(landing.strftime("%A, %d %B %Y"))  # format it nicely
print(launch + timedelta(weeks=1))
print(date.fromisoformat("2026-12-26").weekday())   # Monday is 0
print(datetime(2026, 12, 31, 23, 59).isoformat())
```

## collections: power-ups for containers

```python
from collections import Counter, defaultdict, namedtuple

# Counter: counting made trivial
words = "the cat and the hat and the bat".split()
c = Counter(words)
print(c)
print(c.most_common(2))

# defaultdict: a dict that creates missing values automatically
groups = defaultdict(list)
for name in ["Ana", "Ben", "Bea", "Carl", "Ali"]:
    groups[name[0]].append(name)
print(dict(groups))

# namedtuple: a tuple with named fields
Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p.x, p.y, p)
```

## statistics

```python
import statistics as st

data = [2.5, 3.1, 2.8, 3.6, 2.9, 3.0, 9.9]
print("mean  ", round(st.mean(data), 3))
print("median", st.median(data))          # less affected by the 9.9 outlier
print("stdev ", round(st.stdev(data), 3))
```

## Making your own module

Any `.py` file is a module. Here we write one to the (virtual) disk and import it:

```python
code = '''
"""Tiny geometry helpers."""
import math

def circle_area(r):
    return math.pi * r ** 2

def circle_circumference(r):
    return 2 * math.pi * r
'''
with open("geometry.py", "w") as f:
    f.write(code)

import importlib, geometry
importlib.reload(geometry)          # pick up changes if run again
print(round(geometry.circle_area(2), 2))
print(round(geometry.circle_circumference(2), 2))
```

:::tip if __name__ == "__main__":
When a file is run directly, its `__name__` is `"__main__"`. When it's imported, `__name__` is the module's name. That's why many scripts end with `if __name__ == "__main__": main()`: the `main()` code runs when you execute the file, but not when another program imports it.
:::

:::note Installing more packages
Beyond the standard library there are 500,000+ packages on PyPI (pypi.org). On your own computer you install them with `pip install package-name`. On this site, numpy, pandas, matplotlib and scikit-learn load automatically when you import them.
:::

:::book
- *Head First Python*: Chapter 4 (functions and modules), Chapter 1 (the standard library, `datetime`, `random`)
- *Learn Python 3 the Hard Way*: Exercise 40 (modules, classes and objects)
:::

## Exercises

:::exercise dice-stats | 🎲 Two-dice probability lab | 2
Which total comes up most when you roll **two dice**? Let's find out by experiment.

1. Call `random.seed(42)` first, so the results are reproducible
2. Roll two dice **10,000 times**, adding up each pair
3. Count the totals in `totals`, a `Counter`
4. Store the most common total in `most_common_total`
5. Store the fraction of rolls that came up 7 in `p_seven` (count of 7 ÷ 10,000)

Maths says `p_seven` should be close to 6/36 ≈ 0.167. Is it?
---starter
import random
from collections import Counter

totals = Counter()
most_common_total = 0
p_seven = 0

print(most_common_total, p_seven)
---tests
# test: Rolls 10,000 times
assert sum(totals.values()) == 10_000, f"The counts should add up to 10000 rolls, got {sum(totals.values())}"
# test: Totals are between 2 and 12
assert set(totals) <= set(range(2, 13)) and len(totals) == 11, f"Two dice give totals 2 to 12; got keys {sorted(totals)}"
# test: 7 is the most common total
assert most_common_total == 7, f"most_common_total should be 7, got {most_common_total}"
# test: p_seven is close to 1/6
assert abs(p_seven - 1/6) < 0.02, f"p_seven should be about 0.167, got {p_seven}"
assert p_seven == totals[7] / 10_000, "p_seven should be totals[7] / 10000"
# test: Uses the seed
assert "seed(42)" in source, "Call random.seed(42) before rolling."
---hint
`for _ in range(10_000): totals[random.randint(1, 6) + random.randint(1, 6)] += 1`
---hint
`totals.most_common(1)` returns a list like `[(7, 1667)]`, so `totals.most_common(1)[0][0]` is the total.
---solution
import random
from collections import Counter

random.seed(42)
totals = Counter()
for _ in range(10_000):
    totals[random.randint(1, 6) + random.randint(1, 6)] += 1

most_common_total = totals.most_common(1)[0][0]
p_seven = totals[7] / 10_000

print(most_common_total, p_seven)
:::

:::exercise date-detective | 📆 Date detective | 1
Using `datetime.date`, write two functions:

- `weekday_name(iso)` takes a date string like `"1969-07-20"` and **returns** the weekday name, e.g. `"Sunday"`
- `days_between(iso1, iso2)` **returns** how many days apart the two dates are, always as a **positive** number

`date.fromisoformat()` turns a string into a date, and `.strftime("%A")` gives the weekday name.
---starter
from datetime import date


def weekday_name(iso):
    return ""


def days_between(iso1, iso2):
    return 0


print(weekday_name("1969-07-20"))               # the Moon landing
print(days_between("2000-01-01", "2026-12-26"))
---tests
# test: The Moon landing was on a Sunday
assert weekday_name("1969-07-20") == "Sunday", f"weekday_name('1969-07-20') should be 'Sunday', got {weekday_name('1969-07-20')!r}"
# test: Other weekdays
assert weekday_name("2000-01-01") == "Saturday", "1 January 2000 was a Saturday."
assert weekday_name("2026-12-26") == "Saturday", "26 December 2026 is a Saturday."
# test: Days between two dates
assert days_between("2026-01-01", "2026-12-31") == 364, f"Got {days_between('2026-01-01', '2026-12-31')}"
assert days_between("2000-01-01", "2026-12-26") == 9856, f"Got {days_between('2000-01-01', '2026-12-26')}"
# test: Order doesn't matter
assert days_between("2026-12-31", "2026-01-01") == 364, "days_between should be positive whichever date comes first. Try abs()."
---hint
`d = date.fromisoformat(iso)` then `return d.strftime("%A")`.
---hint
Subtracting two dates gives a `timedelta`, and its `.days` is the number of days. Wrap it in `abs()`.
---solution
from datetime import date


def weekday_name(iso):
    return date.fromisoformat(iso).strftime("%A")


def days_between(iso1, iso2):
    return abs((date.fromisoformat(iso2) - date.fromisoformat(iso1)).days)


print(weekday_name("1969-07-20"))               # the Moon landing
print(days_between("2000-01-01", "2026-12-26"))
:::

:::exercise great-circle | 🌍 Flight distance calculator | 3
How far is it from London to Paris *as the plane flies*? On a sphere, the shortest distance between two points uses the **haversine formula**:

```output
a = sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2)
d = 2 · R · asin(√a)
```

where φ is latitude, λ is longitude (both **in radians**), Δ means "difference", and R = 6371 km is the Earth's radius.

Write `distance_km(lat1, lon1, lat2, lon2)` (inputs in **degrees**) that returns the distance rounded to 1 decimal. London (51.5074, −0.1278) to Paris (48.8566, 2.3522) is about **343.6 km**.
---starter
import math


def distance_km(lat1, lon1, lat2, lon2):
    R = 6371
    return 0


print(distance_km(51.5074, -0.1278, 48.8566, 2.3522))   # London → Paris
---tests
import math as _m

def ref(a, b, c, d):
    p1, p2 = _m.radians(a), _m.radians(c)
    dp, dl = _m.radians(c - a), _m.radians(d - b)
    h = _m.sin(dp / 2) ** 2 + _m.cos(p1) * _m.cos(p2) * _m.sin(dl / 2) ** 2
    return round(2 * 6371 * _m.asin(_m.sqrt(h)), 1)
# test: London → Paris ≈ 343.6 km
got = distance_km(51.5074, -0.1278, 48.8566, 2.3522)
assert abs(got - 343.6) <= 0.1, f"Expected about 343.6 km, got {got}. Did you convert degrees to radians?"
# test: New York → Tokyo
got = distance_km(40.7128, -74.0060, 35.6762, 139.6503)
assert abs(got - ref(40.7128, -74.0060, 35.6762, 139.6503)) <= 0.1, f"New York → Tokyo should be about {ref(40.7128, -74.0060, 35.6762, 139.6503)} km, got {got}"
# test: Same place is 0 km
assert distance_km(10, 20, 10, 20) == 0, "The distance from a place to itself is 0."
# test: Pole to pole is half the Earth's circumference
assert abs(distance_km(90, 0, -90, 0) - 20015.1) <= 0.2, f"Pole to pole should be about 20015.1 km, got {distance_km(90, 0, -90, 0)}"
---hint
Convert first: `phi1 = math.radians(lat1)`, `phi2 = math.radians(lat2)`, `dphi = math.radians(lat2 - lat1)`, `dlam = math.radians(lon2 - lon1)`.
---hint
`a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlam / 2) ** 2`
---hint
`return round(2 * R * math.asin(math.sqrt(a)), 1)`
---solution
import math


def distance_km(lat1, lon1, lat2, lon2):
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlam = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlam / 2) ** 2
    return round(2 * R * math.asin(math.sqrt(a)), 1)


print(distance_km(51.5074, -0.1278, 48.8566, 2.3522))   # London → Paris
:::

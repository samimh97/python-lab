## Why files?

Variables vanish when a program ends. **Files** keep data around: notes, settings, measurements, results. Python makes reading and writing them easy.

:::note Files on this site
Your code here runs in a small virtual computer inside your browser, with its own little disk. Files you create live there until you reload the page. Exercises that need a data file create it for you automatically.
:::

## Writing a file

`open(filename, mode)` opens a file. The mode says what you want to do:

| Mode | Meaning |
|---|---|
| `"r"` | read (the default). The file must exist |
| `"w"` | write. Creates the file, **erasing** anything already in it |
| `"a"` | append. Adds to the end of the file |

Always open files with a `with` block. It **closes the file automatically** when the block ends, even if an error happens:

```python
with open("diary.txt", "w") as f:
    f.write("Day 1: Started learning Python.\n")
    f.write("Day 2: Loops are fun!\n")

with open("diary.txt", "a") as f:
    f.write("Day 3: Files are easy.\n")

with open("diary.txt") as f:
    print(f.read())
```

:::warn write() doesn't add newlines
Unlike `print()`, `f.write()` writes exactly what you give it. Add `"\n"` yourself at the end of each line. (Or use `print("text", file=f)`, which adds the newline for you.)
:::

## Reading a file

There are three common ways:

```python
with open("planets.txt", "w") as f:
    f.write("Mercury\nVenus\nEarth\nMars\n")

with open("planets.txt") as f:
    whole = f.read()              # 1. everything as one string
print(repr(whole))

with open("planets.txt") as f:
    lines = f.readlines()         # 2. a list of lines (with \n)
print(lines)

with open("planets.txt") as f:
    for line in f:                # 3. loop line by line (best for big files)
        print(line.strip().upper())
```

`line.strip()` removes the `\n` at the end of each line. You'll write it a lot!

## CSV files

**CSV** (comma-separated values) is the most common format for tables of data: one row per line, columns separated by commas. Spreadsheet programs open and save it. Python's `csv` module handles the details, like commas inside quotes:

```python
import csv

with open("pets.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["name", "species", "age"])
    writer.writerow(["Rex", "dog", 4])
    writer.writerow(["Tom", "cat", 7])
    writer.writerow(["Nemo", "fish", 1])

with open("pets.csv", newline="") as f:
    for row in csv.reader(f):
        print(row)
```

`csv.DictReader` is even nicer: each row becomes a **dictionary**, keyed by the column names in the first line:

```python
import csv

with open("pets.csv", "w", newline="") as f:
    f.write("name,species,age\nRex,dog,4\nTom,cat,7\nNemo,fish,1\n")

with open("pets.csv", newline="") as f:
    ages = []
    for row in csv.DictReader(f):
        print(f"{row['name']} the {row['species']}")
        ages.append(int(row["age"]))     # values are always strings!
print("Average age:", sum(ages) / len(ages))
```

## Handling missing files

```python
try:
    with open("does_not_exist.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("No such file. Check the name!")

import os
print(os.path.exists("pets.csv"), os.path.exists("nope.txt"))
print(os.listdir("."))
```

:::book
- *Learn Python 3 the Hard Way*: Exercises 15–17 and 20 (reading and writing files, more files, functions and files)
- *Head First Python*: Chapter 6 (storing and manipulating data)
- *Python for Data Analysis*: Ch. 3, "Files and the Operating System"
:::

## Exercises

:::exercise captains-log | 🛸 The captain's log | 1
The starship's log has been saved to `log.txt` (one entry per line). Read it and find:

- `entries`: the number of lines in the log
- `alien_entries`: a list of the lines (stripped of `\n`) that mention **"alien"**, in any capitalisation
- `last_entry`: the final line, stripped
---starter
entries = 0
alien_entries = []
last_entry = ""

with open("log.txt") as f:
    print(f.read())
---setup
with open("log.txt", "w") as f:
    f.write("""Stardate 41153: Departed from Earth orbit.
Stardate 41154: Routine scan of the Neutral Zone.
Stardate 41160: Detected an ALIEN signal near Rigel.
Stardate 41162: Signal decoded: it is a greeting.
Stardate 41170: Alien vessel approaching, shields up.
Stardate 41171: Friendly contact! They brought snacks.
Stardate 41180: Returning home.
""")
---tests
# test: Counts the entries
assert entries == 7, f"entries should be 7, got {entries}"
# test: Finds the alien entries
assert alien_entries == ["Stardate 41160: Detected an ALIEN signal near Rigel.", "Stardate 41170: Alien vessel approaching, shields up."], f"alien_entries is {alien_entries}"
# test: Finds the last entry
assert last_entry == "Stardate 41180: Returning home.", f"last_entry should be 'Stardate 41180: Returning home.', got {last_entry!r}"
# test: Reads the file (not copied text)
assert "open(" in source and "Rigel" not in source, "Read the data from log.txt instead of typing it in."
---hint
`lines = f.readlines()` gives a list. Its `len()` is the number of entries.
---hint
For each line: `line = line.strip()`, then `if "alien" in line.lower(): alien_entries.append(line)`.
---solution
lines = []
with open("log.txt") as f:
    for line in f:
        lines.append(line.strip())

entries = len(lines)
alien_entries = []
for line in lines:
    if "alien" in line.lower():
        alien_entries.append(line)
last_entry = lines[-1]
print(entries, "entries;", len(alien_entries), "mention aliens")
:::

:::exercise save-readings | 📓 Lab notebook writer | 2
Write a function `save_readings(filename, readings)` that writes a list of numbers to a file, **one per line**, in the format `index,value` with the value showing **2 decimals**, under a header line `index,value`.

`save_readings("run1.csv", [0.5, 1.25, 3])` should create:

```output
index,value
0,0.50
1,1.25
2,3.00
```

Then write a second function `load_readings(filename)` that reads such a file back and **returns** the list of values as floats.
---starter
def save_readings(filename, readings):
    pass


def load_readings(filename):
    return []


save_readings("run1.csv", [0.5, 1.25, 3])
print(open("run1.csv").read())
print(load_readings("run1.csv"))
---tests
import os
# test: Writes the header and lines
save_readings("t1.csv", [0.5, 1.25, 3])
text = open("t1.csv").read()
assert text == "index,value\n0,0.50\n1,1.25\n2,3.00\n", f"The file contents are wrong:\n{text!r}"
# test: Overwrites an existing file
save_readings("t1.csv", [9.999])
text = open("t1.csv").read()
assert text == "index,value\n0,10.00\n", f"Saving again should replace the file. Got:\n{text!r}"
# test: Loads values back as floats
save_readings("t2.csv", [3.14159, 2.71828, 1.0])
assert load_readings("t2.csv") == [3.14, 2.72, 1.0], f"load_readings should return [3.14, 2.72, 1.0], got {load_readings('t2.csv')}"
# test: Works with an empty list
save_readings("t3.csv", [])
assert open("t3.csv").read() == "index,value\n" and load_readings("t3.csv") == [], "An empty list should give just the header, and load back as []."
---hint
Open with `"w"` so old content is replaced. Write the header first: `f.write("index,value\n")`.
---hint
`for i, value in enumerate(readings): f.write(f"{i},{value:.2f}\n")`
---hint
To load: skip the first line (`next(f)` or `lines[1:]`), then for each line `float(line.strip().split(",")[1])`.
---solution
def save_readings(filename, readings):
    with open(filename, "w") as f:
        f.write("index,value\n")
        for i, value in enumerate(readings):
            f.write(f"{i},{value:.2f}\n")


def load_readings(filename):
    values = []
    with open(filename) as f:
        next(f)                      # skip the header
        for line in f:
            values.append(float(line.strip().split(",")[1]))
    return values


save_readings("run1.csv", [0.5, 1.25, 3])
print(open("run1.csv").read())
print(load_readings("run1.csv"))
:::

:::exercise gradebook | 🎓 CSV report cards | 2
The school's grades are in `grades.csv` (columns `name,math,physics,chemistry`). Using the `csv` module:

1. Build `averages`, a dictionary of name → average grade, rounded to 1 decimal
2. Find `top_student`, the name with the highest average
3. Write `report.csv` with the header `name,average,result` and one row per student (same order as the input). `result` is `pass` if the average is at least 50, else `fail`.
---starter
import csv

averages = {}
top_student = ""

with open("grades.csv", newline="") as f:
    for row in csv.DictReader(f):
        print(row)
---setup
with open("grades.csv", "w") as f:
    f.write("name,math,physics,chemistry\nAmara,78,85,90\nBjorn,45,52,38\nChloe,92,88,95\nDev,60,41,55\nElif,30,49,62\n")
---tests
import csv
# test: Averages are correct
want = {"Amara": 84.3, "Bjorn": 45.0, "Chloe": 91.7, "Dev": 52.0, "Elif": 47.0}
assert averages == want, f"averages should be {want}, got {averages}"
# test: Finds the top student
assert top_student == "Chloe", f"top_student should be 'Chloe', got {top_student!r}"
# test: report.csv has the right header
import os
assert os.path.exists("report.csv"), "Write the file report.csv."
rows = list(csv.reader(open("report.csv", newline="")))
assert rows[0] == ["name", "average", "result"], f"The header should be name,average,result; got {rows[0]}"
# test: report.csv has a row per student
body = [r for r in rows[1:] if r]
assert [r[0] for r in body] == ["Amara", "Bjorn", "Chloe", "Dev", "Elif"], f"Expected one row per student in the original order; got {body}"
assert [float(r[1]) for r in body] == [84.3, 45.0, 91.7, 52.0, 47.0], "The average column is wrong."
# test: Pass/fail results
assert [r[2] for r in body] == ["pass", "fail", "pass", "pass", "fail"], f"The result column should be pass, fail, pass, pass, fail; got {[r[2] for r in body]}"
---hint
Inside the reader loop: `grades = [int(row["math"]), int(row["physics"]), int(row["chemistry"])]`, then `averages[row["name"]] = round(sum(grades) / 3, 1)`.
---hint
`top_student = max(averages, key=averages.get)`
---hint
Writing: `with open("report.csv", "w", newline="") as f:` then `w = csv.writer(f)`, `w.writerow(["name", "average", "result"])`, and one `writerow` per item in `averages.items()`.
---solution
import csv

averages = {}
with open("grades.csv", newline="") as f:
    for row in csv.DictReader(f):
        grades = [int(row["math"]), int(row["physics"]), int(row["chemistry"])]
        averages[row["name"]] = round(sum(grades) / len(grades), 1)

top_student = max(averages, key=averages.get)

with open("report.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["name", "average", "result"])
    for name, avg in averages.items():
        w.writerow([name, avg, "pass" if avg >= 50 else "fail"])

print(averages)
print("Top student:", top_student)
:::

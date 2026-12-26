## Asking the user: `input()`

`input()` pauses the program, waits for the user to type something, and gives it back as a **string**. On this site you type your answers into the **⌨️ Input** box below the editor *before* pressing Run, one line per `input()` call.

```python stdin=Ada,36
name = input("What's your name? ")
age = input("How old are you? ")
print(f"Hi {name}! Next year you'll be {int(age) + 1}.")
```

:::warn input() always gives text
Even if the user types `36`, you get the string `"36"`. Convert it before doing maths: `int(input(...))` for whole numbers, `float(input(...))` for decimals.
:::

## True or False: booleans

Comparisons produce one of two special values, `True` or `False`. These are called **booleans**.

| Operator | Meaning |
|---|---|
| `==` | equal to (two `=` signs! one `=` is assignment) |
| `!=` | not equal to |
| `<`, `>` | less than, greater than |
| `<=`, `>=` | less/greater than or equal to |

```python
print(5 > 3)
print(5 == 5.0)
print("apple" == "Apple")     # case matters
print(3 != 4)
print(1 < 5 < 10)             # comparisons can be chained!
print("py" in "python")       # membership
```

Combine booleans with `and`, `or` and `not`:

```python
age = 25
has_ticket = True
print(age >= 18 and has_ticket)   # both must be True
print(age < 12 or age > 65)       # at least one must be True
print(not has_ticket)             # flips True ↔ False
```

## if, elif, else

`if` runs a block of code only when a condition is `True`. The block is the **indented** lines after the colon:

```python
temperature = 31

if temperature > 30:
    print("It's hot! 🥵")
    print("Drink water.")
print("This line always runs.")
```

Add `else` for the "otherwise" case, and `elif` ("else if") for more options. Python checks them **from top to bottom** and runs only the **first** branch that matches:

```python
score = 73

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 60:
    grade = "D"
else:
    grade = "F"
print(f"Score {score} → grade {grade}")
```

Try changing `score` to 95, 60 and 12.

:::tip Indentation is the law
Python uses indentation (4 spaces is standard) to know which lines belong to the `if`. In this editor `Tab` inserts 4 spaces and `Shift+Tab` removes them. Forgetting the colon `:` or the indentation are the two most common beginner errors.
:::

### Nested decisions

An `if` can live inside another `if`:

```python
is_raining = True
has_umbrella = False

if is_raining:
    if has_umbrella:
        print("Walk, you'll stay dry.")
    else:
        print("Take the bus!")
else:
    print("Enjoy the sunshine.")
```

## Truthiness

Python treats some values as "falsy" in an `if`: `0`, `0.0`, `""` (empty string), `[]` (empty list), `None`. Everything else is "truthy".

```python
name = ""
if name:
    print(f"Hello {name}")
else:
    print("You didn't type a name!")
```

## One-line decisions

For simple choices there is a compact form: `value_if_true if condition else value_if_false`.

```python
n = 7
kind = "even" if n % 2 == 0 else "odd"
print(n, "is", kind)
```

:::book
- *Learn Python 3 the Hard Way*: Exercises 11–14 (input, prompting), 27–31 (logic, boolean practice, if, else, decisions)
- *Head First Python*: Chapter 1 (if/elif/else and suites)
:::

## Exercises

:::exercise ticket-booth | 🎟️ Theme park ticket booth | 1
Write the program for the ticket booth. It asks for the visitor's age with `input()` and prints the price:

| Age | Price |
|---|---|
| under 5 | free |
| 5 to 17 | $6 |
| 18 to 64 | $12 |
| 65 and over | $7 |

Print `Ticket price: free` or `Ticket price: $12` and so on. The checker will try lots of ages, including the tricky boundary ones.
---starter
age = int(input("Age? "))

# decide the price here
print("Ticket price:")
---stdin
30
---tests
def price_for(age):
    out = run_with_input(age).strip().splitlines()
    return out[-1] if out else ""
# test: An adult (30) pays $12
assert price_for(30).endswith("Ticket price: $12"), f"Age 30 → expected 'Ticket price: $12', got {price_for(30)!r}"
# test: A toddler (3) is free
assert price_for(3).endswith("Ticket price: free"), f"Age 3 → expected 'Ticket price: free', got {price_for(3)!r}"
# test: Children 5–17 pay $6
for a in (5, 12, 17):
    assert price_for(a).endswith("Ticket price: $6"), f"Age {a} → expected 'Ticket price: $6', got {price_for(a)!r}"
# test: Boundaries 18 and 64 pay $12
for a in (18, 64):
    assert price_for(a).endswith("Ticket price: $12"), f"Age {a} → expected 'Ticket price: $12', got {price_for(a)!r}"
# test: Seniors (65+) pay $7
for a in (65, 90):
    assert price_for(a).endswith("Ticket price: $7"), f"Age {a} → expected 'Ticket price: $7', got {price_for(a)!r}"
# test: Age 4 is still free
assert price_for(4).endswith("Ticket price: free"), f"Age 4 → expected 'Ticket price: free', got {price_for(4)!r}"
---hint
Start with the smallest group: `if age < 5:` … then `elif age <= 17:` … and so on.
---hint
Because `elif` only runs when the earlier conditions were False, `elif age <= 17` already knows the age is at least 5.
---solution
age = int(input("Age? "))

if age < 5:
    price = "free"
elif age <= 17:
    price = "$6"
elif age <= 64:
    price = "$12"
else:
    price = "$7"
print("Ticket price:", price)
:::

:::exercise leap-year | 📅 The leap year oracle | 2
A year is a **leap year** if:

- it is divisible by 4,
- **except** years divisible by 100, which are *not* leap years,
- **except** years divisible by 400, which *are* leap years after all.

So 2024 ✅, 2023 ❌, 1900 ❌, 2000 ✅. Read a year with `input()` and print either `2024 is a leap year` or `1900 is not a leap year`.
---starter
year = int(input("Year? "))

print(year, "is a leap year")
---stdin
2024
---tests
def ask(y):
    out = run_with_input(y).strip().splitlines()
    return out[-1] if out else ""
cases = {2024: True, 2023: False, 1900: False, 2000: True, 2100: False, 1600: True, 1996: True, 2019: False}
# test: Ordinary years (2023, 2019) are not leap years
for y in (2023, 2019):
    assert ask(y).endswith(f"{y} is not a leap year"), f"{y} → expected '{y} is not a leap year', got {ask(y)!r}"
# test: Years divisible by 4 (2024, 1996) are leap years
for y in (2024, 1996):
    assert ask(y).endswith(f"{y} is a leap year"), f"{y} → expected '{y} is a leap year', got {ask(y)!r}"
# test: Century years (1900, 2100) are not leap years
for y in (1900, 2100):
    assert ask(y).endswith(f"{y} is not a leap year"), f"{y} → expected '{y} is not a leap year', got {ask(y)!r}"
# test: Years divisible by 400 (2000, 1600) are leap years
for y in (2000, 1600):
    assert ask(y).endswith(f"{y} is a leap year"), f"{y} → expected '{y} is a leap year', got {ask(y)!r}"
---hint
"Divisible by 4" in Python is `year % 4 == 0`.
---hint
Check the most specific rule first: `if year % 400 == 0:` → leap, `elif year % 100 == 0:` → not leap, `elif year % 4 == 0:` → leap, `else:` → not leap.
---hint
Or as one condition: `(year % 4 == 0 and year % 100 != 0) or year % 400 == 0`
---solution
year = int(input("Year? "))

if (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:
    print(year, "is a leap year")
else:
    print(year, "is not a leap year")
:::

:::exercise rps-referee | ✊ Rock, paper, scissors referee | 2
Two players type their moves (one `input()` each). Print who wins:

- `Player 1 wins!`, `Player 2 wins!` or `It's a tie!`
- Rock beats scissors, scissors beats paper, paper beats rock.
- Players are sloppy typists: `"  ROCK "` should count as `rock`. Use `.strip().lower()`.
- If either move isn't rock, paper or scissors, print `Invalid move!`
---starter
p1 = input("Player 1: ")
p2 = input("Player 2: ")

print("It's a tie!")
---stdin
rock
scissors
---tests
def ref(a, b):
    out = run_with_input(a, b).strip().splitlines()
    return out[-1] if out else ""
def expect(a, b, want):
    got = ref(a, b)
    assert got.endswith(want), f"{a!r} vs {b!r} → expected {want!r}, got {got!r}"
# test: Rock beats scissors
expect("rock", "scissors", "Player 1 wins!")
expect("scissors", "rock", "Player 2 wins!")
# test: Scissors beats paper, paper beats rock
expect("scissors", "paper", "Player 1 wins!")
expect("paper", "rock", "Player 1 wins!")
expect("rock", "paper", "Player 2 wins!")
expect("paper", "scissors", "Player 2 wins!")
# test: Same move is a tie
for m in ("rock", "paper", "scissors"):
    expect(m, m, "It's a tie!")
# test: Sloppy typing still works
expect("  ROCK ", "Scissors", "Player 1 wins!")
# test: Nonsense moves are rejected
expect("lizard", "rock", "Invalid move!")
expect("rock", "", "Invalid move!")
---hint
Clean the moves first: `p1 = p1.strip().lower()`.
---hint
Check for invalid moves first: `valid = ("rock", "paper", "scissors")`, then `if p1 not in valid or p2 not in valid:`.
---hint
After the tie check, list the three ways Player 1 can win in one condition joined with `or`. Anything else means Player 2 won.
---solution
p1 = input("Player 1: ").strip().lower()
p2 = input("Player 2: ").strip().lower()
valid = ("rock", "paper", "scissors")

if p1 not in valid or p2 not in valid:
    print("Invalid move!")
elif p1 == p2:
    print("It's a tie!")
elif (p1 == "rock" and p2 == "scissors") or \
     (p1 == "scissors" and p2 == "paper") or \
     (p1 == "paper" and p2 == "rock"):
    print("Player 1 wins!")
else:
    print("Player 2 wins!")
:::

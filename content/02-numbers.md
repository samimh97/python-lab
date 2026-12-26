## Python is a calculator

Python understands maths. Run this and compare each answer with what you expected:

```python
print(7 + 3)    # addition
print(7 - 3)    # subtraction
print(7 * 3)    # multiplication
print(7 / 3)    # division (always gives a decimal)
print(7 ** 2)   # power: 7 squared
```

Two more operators are surprisingly useful:

| Operator | Name | Example | Result |
|---|---|---|---|
| `//` | floor division (whole part) | `17 // 5` | `3` |
| `%` | modulo (remainder) | `17 % 5` | `2` |

17 sweets shared between 5 children: each gets `17 // 5 = 3`, and `17 % 5 = 2` are left over.

```python
print(17 // 5, "sweets each")
print(17 % 5, "left over")
print(10 % 2, "means 10 is even")   # remainder 0 when dividing by 2
```

### Order of operations

Python follows normal maths rules: `**` first, then `* / // %`, then `+ -`. Use parentheses whenever you want to be sure:

```python
print(2 + 3 * 4)      # 14, multiplication first
print((2 + 3) * 4)    # 20, parentheses first
print(-2 ** 2)        # -4! the power happens before the minus
```

## Integers and floats

Python has two main kinds of numbers:

- **int**: whole numbers like `42`, `-7`, `1_000_000` (underscores are allowed for readability)
- **float**: numbers with a decimal point like `3.14`, `-0.5`, `6.022e23` (that last one means 6.022 × 10²³)

```python
print(type(42))
print(type(3.14))
print(type(10 / 2))     # division always gives a float
print(6.022e23)         # scientific notation
print(0.1 + 0.2)        # floats are approximate!
print(round(0.1 + 0.2, 2))
```

:::warn Floats are approximate
`0.1 + 0.2` gives `0.30000000000000004` because computers store decimals in binary, and most decimals can't be stored exactly. It's not a Python bug: every language does this. Use `round()` when displaying results.
:::

## Variables: names for values

A **variable** is a name that refers to a value. You create one with `=`, which means *"store the value on the right under the name on the left"*. It is **not** the equals of maths.

```python
width = 8
height = 5
area = width * height
print("The area is", area)
```

Variables can be changed (that's why they're called *variables*). The right side is always worked out **first**, so this is perfectly fine:

```python
score = 10
score = score + 5     # take the old score, add 5, store it back
print(score)
score += 5            # a shortcut for the same thing
print(score)
score *= 2            # also -=, /=, //=, %=, **=
print(score)
```

### Naming rules

- Names may contain letters, digits and `_`, but cannot **start** with a digit: `player2` ✅, `2player` ❌
- Names are case-sensitive: `Age` and `age` are different variables
- Use `snake_case` for multi-word names: `total_price`, `max_speed`
- Choose names that describe the value: `temperature_c` beats `t`

## Converting between types

```python
print(int(3.99))       # chops off the decimals → 3
print(float(7))        # → 7.0
print(int("42") + 1)   # text → number
print(str(42) + "!")   # number → text
print(round(3.14159, 2))
print(abs(-12))        # absolute value
```

:::fun Python handles huge numbers
Python integers have no size limit. Try `print(2 ** 1000)`!
:::

:::book
- *Learn Python 3 the Hard Way*: Exercises 3–5 (numbers, maths, variables and names)
- *Python for Data Analysis*: Ch. 2, "Scalar Types"
:::

## Exercises

:::exercise pizza-party | 🍕 Pizza party planner | 1
You're throwing a party for **23 guests**. Everyone eats **3 slices**, and every pizza has **8 slices**.

Create these variables using maths (don't type the answers in yourself!):

- `total_slices`: how many slices are needed in total
- `full_pizzas`: how many *whole* pizzas that is (use `//`)
- `extra_slices`: how many slices are still needed after the whole pizzas (use `%`)

Then print a message like: `Order 8 pizzas plus 5 slices.`
---starter
guests = 23
slices_per_guest = 3
slices_per_pizza = 8

total_slices = 0     # replace 0 with a calculation
full_pizzas = 0      # use //
extra_slices = 0     # use %

print("Order", full_pizzas, "pizzas plus", extra_slices, "slices.")
---tests
# test: total_slices is correct
assert total_slices == 69, f"total_slices should be guests × slices_per_guest = 69, but it is {total_slices}."
# test: full_pizzas uses floor division
assert full_pizzas == 8, f"full_pizzas should be 69 // 8 = 8, but it is {full_pizzas}."
# test: extra_slices uses the remainder
assert extra_slices == 5, f"extra_slices should be 69 % 8 = 5, but it is {extra_slices}."
# test: Values are calculated, not typed in
assert "//" in source and "%" in source, "Calculate full_pizzas with // and extra_slices with %."
# test: Prints the order
assert "Order 8 pizzas plus 5 slices." in output, "Print the final message: Order 8 pizzas plus 5 slices."
---hint
`total_slices = guests * slices_per_guest`
---hint
`full_pizzas = total_slices // slices_per_pizza` and `extra_slices = total_slices % slices_per_pizza`.
---solution
guests = 23
slices_per_guest = 3
slices_per_pizza = 8

total_slices = guests * slices_per_guest
full_pizzas = total_slices // slices_per_pizza
extra_slices = total_slices % slices_per_pizza

print("Order", full_pizzas, "pizzas plus", extra_slices, "slices.")
:::

:::exercise time-machine | ⏱️ The time machine's clock | 2
Your time machine only displays time travelled in **seconds**, which is useless for humans. Convert `seconds` into days, hours, minutes and remaining seconds, and store them in the variables `days`, `hours`, `minutes` and `secs`.

For `seconds = 100_000` your program should print:

```output
1 days, 3 hours, 46 minutes, 40 seconds
```

⚠️ The checker will also try your program with a **different** number of seconds, so the maths has to work for any value. Keep the line `seconds = 100_000` at the top.
---starter
seconds = 100_000

# There are 86400 seconds in a day, 3600 in an hour, 60 in a minute.
days = 0
hours = 0
minutes = 0
secs = 0

print(days, "days,", hours, "hours,", minutes, "minutes,", secs, "seconds")
---tests
import re

def rerun(n):
    src = re.sub(r"^seconds\s*=.*$", f"seconds = {n}", source, count=1, flags=re.M)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env["days"], env["hours"], env["minutes"], env["secs"]
# test: Works for 100_000 seconds
assert (days, hours, minutes, secs) == (1, 3, 46, 40), f"Expected 1 day, 3 h, 46 min, 40 s but got {days}, {hours}, {minutes}, {secs}."
# test: Works for a different number (200_000 s)
got = rerun(200_000)
assert got == (2, 7, 33, 20), f"With seconds = 200000 expected (2, 7, 33, 20) but got {got}. Use // and % on the seconds variable instead of fixed numbers."
# test: Works for a big number (1_000_000 s)
got = rerun(1_000_000)
assert got == (11, 13, 46, 40), f"With seconds = 1000000 expected (11, 13, 46, 40) but got {got}."
# test: Prints the summary line
assert "1 days, 3 hours, 46 minutes, 40 seconds" in output, "Print the summary line in the format shown."
---hint
`days = seconds // 86400` gives the whole days. What's left over is `seconds % 86400`.
---hint
Keep a running "leftover" variable: `rest = seconds % 86400`, then `hours = rest // 3600`, `rest = rest % 3600`, and so on.
---solution
seconds = 100_000

days = seconds // 86400
rest = seconds % 86400
hours = rest // 3600
rest = rest % 3600
minutes = rest // 60
secs = rest % 60

print(days, "days,", hours, "hours,", minutes, "minutes,", secs, "seconds")
:::

:::exercise photon-energy | 🔬 Photon energy calculator | 2
A green laser pointer emits light with a wavelength of **532 nm**. The energy of one photon is

E = h·c / λ

where h = 6.626 × 10⁻³⁴ J·s (Planck's constant), c = 2.998 × 10⁸ m/s (speed of light), and λ is the wavelength **in metres**.

1. Convert `wavelength_nm` to metres in a variable `wavelength_m` (1 nm = 1e-9 m).
2. Calculate `energy_J`, the photon energy in joules.
3. Convert it to electron-volts in `energy_eV` (1 eV = 1.602 × 10⁻¹⁹ J).
4. Print `532 nm photon: 2.33 eV`, with the energy rounded to 2 decimals.

The checker will also try a violet 405 nm laser, so use the variables, not fixed numbers.
---starter
h = 6.626e-34      # Planck's constant, J*s
c = 2.998e8        # speed of light, m/s
eV = 1.602e-19     # joules in one electron-volt

wavelength_nm = 532

wavelength_m = 0
energy_J = 0
energy_eV = 0

print(wavelength_nm, "nm photon:", round(energy_eV, 2), "eV")
---tests
import re

def rerun(nm):
    src = re.sub(r"^wavelength_nm\s*=.*$", f"wavelength_nm = {nm}", source, count=1, flags=re.M)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env["energy_eV"]
# test: Wavelength converted to metres
assert abs(wavelength_m - 532e-9) < 1e-12, f"wavelength_m should be 5.32e-07 m, but it is {wavelength_m}."
# test: Energy in joules is correct
assert abs(energy_J - 3.734e-19) < 0.01e-19, f"energy_J should be about 3.73e-19 J, but it is {energy_J}."
# test: Energy in eV is about 2.33
assert abs(energy_eV - 2.33) < 0.01, f"energy_eV should be about 2.33, but it is {energy_eV}."
# test: Works for a 405 nm violet laser
assert abs(rerun(405) - 3.06) < 0.01, "With wavelength_nm = 405 the energy should be about 3.06 eV."
# test: Prints the rounded result
assert "532 nm photon: 2.33 eV" in output, "Print: 532 nm photon: 2.33 eV"
---hint
`wavelength_m = wavelength_nm * 1e-9`
---hint
`energy_J = h * c / wavelength_m`, then divide by `eV` to get electron-volts.
---solution
h = 6.626e-34      # Planck's constant, J*s
c = 2.998e8        # speed of light, m/s
eV = 1.602e-19     # joules in one electron-volt

wavelength_nm = 532

wavelength_m = wavelength_nm * 1e-9
energy_J = h * c / wavelength_m
energy_eV = energy_J / eV

print(wavelength_nm, "nm photon:", round(energy_eV, 2), "eV")
:::

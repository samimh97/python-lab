## Errors happen. Plan for them.

Programs meet the messy real world: users type letters where numbers belong, files go missing, networks drop. When something goes wrong while the program runs, Python raises an **exception**. If nobody handles it, the program stops and prints a **traceback**.

```python error
def average(numbers):
    return sum(numbers) / len(numbers)

def report(data):
    print("Average:", average(data))

report([4, 8, 15])
report([])          # what is the average of nothing?
```

### Reading a traceback

Read it **from the bottom up**:

1. The **last line** names the exception and describes it: `ZeroDivisionError: division by zero`
2. The lines above show the **chain of calls** that led there, most recent last: `report` called `average`, and `average` failed on line 2.

The most common exceptions you'll meet:

| Exception | Typical cause |
|---|---|
| `NameError` | a misspelled or undefined variable |
| `TypeError` | the wrong type, e.g. `"3" + 4` |
| `ValueError` | the right type but a bad value, e.g. `int("three")` |
| `IndexError` | a list index that's out of range |
| `KeyError` | a missing dictionary key |
| `ZeroDivisionError` | dividing by zero |
| `FileNotFoundError` | opening a file that isn't there |
| `AttributeError` | a method the object doesn't have, e.g. `[1].upper()` |

## try / except

Put risky code in a `try` block. If an exception happens, Python jumps to the matching `except` block instead of crashing:

```python
text = "forty-two"
try:
    number = int(text)
    print("Got", number)
except ValueError:
    print(f"Sorry, {text!r} isn't a number.")
print("The program carries on.")
```

Catch **specific** exceptions, and handle different ones differently. `as err` gives you the exception object, with its message:

```python
def safe_ratio(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return float("inf")
    except TypeError as err:
        print("Bad input:", err)
        return None

print(safe_ratio(10, 4))
print(safe_ratio(1, 0))
print(safe_ratio("10", 2))
```

:::warn Don't catch everything
A bare `except:` (or `except Exception:`) also hides bugs you'd *want* to see, like typos in variable names. Catch the specific exceptions you expect.
:::

### else and finally

- `else` runs only if **no** exception happened
- `finally` runs **always**, error or not, which makes it perfect for clean-up

```python
for text in ["12", "oops"]:
    try:
        value = int(text)
    except ValueError:
        print(f"{text!r}: not a number")
    else:
        print(f"{text!r}: doubled is {value * 2}")
    finally:
        print("  (checked", repr(text) + ")")
```

## The validation loop

Combine `while True`, `try` and `break` to keep asking until the input makes sense:

```python stdin=ten,-5,7
while True:
    try:
        n = int(input("How many tickets? "))
        if n <= 0:
            print("Must be at least 1.")
            continue
        break
    except ValueError:
        print("Please type a whole number.")
print(f"Booking {n} tickets.")
```

## Raising your own exceptions

When **your** function gets input it can't work with, `raise` an exception with a helpful message. That's much better than silently returning a wrong answer:

```python
def set_age(age):
    if not isinstance(age, int):
        raise TypeError("age must be a whole number")
    if age < 0 or age > 150:
        raise ValueError(f"age {age} is not realistic")
    return age

for test in [30, -4, "old"]:
    try:
        print("OK:", set_age(test))
    except (ValueError, TypeError) as err:
        print("Rejected:", err)
```

You can also define your own exception types by inheriting from `Exception` (more on classes in Chapter 12):

```python
class OutOfFuelError(Exception):
    pass

try:
    raise OutOfFuelError("The rocket needs 200 more litres")
except OutOfFuelError as e:
    print("Mission aborted:", e)
```

:::tip assert, for sanity checks
`assert condition, "message"` raises an `AssertionError` if the condition is False. Use it to catch your *own* mistakes while developing. In fact, the checks on this site are made of `assert`s!
:::

:::book
- *Head First Python*: Chapter 11 (exception handling: what to do when things go wrong)
- *Python for Data Analysis*: Ch. 3, "Errors and Exception Handling"
:::

## Exercises

:::exercise safe-divide | 🛡️ The crash-proof calculator | 1
Write `safe_divide(a, b)` that returns `a / b`, but never crashes:

- if `b` is zero, return `None`
- if `a` or `b` isn't a number (e.g. a string), return `None`

Use `try` / `except`, not `if` checks.
---starter
def safe_divide(a, b):
    return a / b


print(safe_divide(10, 4))    # 2.5
print(safe_divide(1, 0))     # None
---tests
# test: Normal division works
assert safe_divide(10, 4) == 2.5, f"safe_divide(10, 4) should be 2.5, got {safe_divide(10, 4)!r}"
assert safe_divide(-9, 3) == -3.0, "safe_divide(-9, 3) should be -3.0"
# test: Division by zero returns None
assert safe_divide(1, 0) is None, "safe_divide(1, 0) should return None"
# test: Text input returns None
assert safe_divide("10", 2) is None, "safe_divide('10', 2) should return None"
assert safe_divide(5, "x") is None, "safe_divide(5, 'x') should return None"
# test: Uses try/except
assert "try" in source and "except" in source, "Use try and except."
---hint
Put `return a / b` inside `try:`.
---hint
You can catch two exception types at once: `except (ZeroDivisionError, TypeError):`
---solution
def safe_divide(a, b):
    try:
        return a / b
    except (ZeroDivisionError, TypeError):
        return None


print(safe_divide(10, 4))    # 2.5
print(safe_divide(1, 0))     # None
:::

:::exercise sensor-parse | 📟 Glitchy sensor data | 2
A temperature sensor sends readings as text, but its cable is loose: some readings are garbled. Write `parse_readings(raw)` that takes a list of strings and **returns a tuple** `(values, bad)`:

- `values`: the list of readings that **can** be converted with `float()`, as floats, in order
- `bad`: how many readings could **not** be converted

Watch out: some good readings have spaces around them (`float()` handles that), and `"nan"` counts as **bad** here (check with `value != value`, which is only True for NaN).
---starter
def parse_readings(raw):
    values = []
    bad = 0
    return values, bad


data = ["21.5", "21.7", "ERR", " 22.0 ", "", "21.9", "##", "1e2", "nan"]
print(parse_readings(data))
---tests
# test: Keeps the good readings
v, b = parse_readings(["21.5", "21.7", "ERR", " 22.0 ", "", "21.9", "##", "1e2", "nan"])
assert v == [21.5, 21.7, 22.0, 21.9, 100.0], f"values should be [21.5, 21.7, 22.0, 21.9, 100.0], got {v}"
# test: Counts the bad readings
assert b == 4, f"There are 4 bad readings ('ERR', '', '##', 'nan'), got {b}"
# test: All good input
assert parse_readings(["1", "2.5"]) == ([1.0, 2.5], 0), f"Got {parse_readings(['1', '2.5'])}"
# test: All bad input
assert parse_readings(["x", "y"]) == ([], 2), f"Got {parse_readings(['x', 'y'])}"
# test: Empty list
assert parse_readings([]) == ([], 0), "An empty list should give ([], 0)"
---hint
Loop over `raw`. In a `try`, convert with `float(text)`. In `except ValueError:` add 1 to `bad`.
---hint
NaN ("not a number") is the only value that isn't equal to itself. After converting, `if value != value:` count it as bad, otherwise `append` it.
---solution
def parse_readings(raw):
    values = []
    bad = 0
    for text in raw:
        try:
            value = float(text)
        except ValueError:
            bad += 1
            continue
        if value != value:      # NaN
            bad += 1
        else:
            values.append(value)
    return values, bad


data = ["21.5", "21.7", "ERR", " 22.0 ", "", "21.9", "##", "1e2", "nan"]
print(parse_readings(data))
:::

:::exercise bank-withdraw | 🏦 The strict bank teller | 2
Write `withdraw(balance, amount)` that returns the new balance after taking out `amount`. But the bank has rules, and you enforce them by **raising** exceptions:

- if `amount` is zero or negative → raise `ValueError("amount must be positive")`
- if `amount` is more than `balance` → raise `ValueError("insufficient funds")`

Then use it **safely** below: try to withdraw 500 from a balance of 300, catch the error, and store its message in `message`.
---starter
def withdraw(balance, amount):
    return balance - amount


# try to withdraw 500 from 300 here and catch the error
message = ""
print(message)
---tests
# test: Normal withdrawal
assert withdraw(100, 30) == 70, f"withdraw(100, 30) should return 70, got {withdraw(100, 30)}"
assert withdraw(50, 50) == 0, "Withdrawing everything should leave 0."
# test: Rejects zero and negative amounts
for amt in (0, -20):
    try:
        withdraw(100, amt)
        raise AssertionError(f"withdraw(100, {amt}) should raise ValueError")
    except ValueError as e:
        assert str(e) == "amount must be positive", f"The message should be 'amount must be positive', got {str(e)!r}"
# test: Rejects overdrafts
try:
    withdraw(300, 500)
    raise AssertionError("withdraw(300, 500) should raise ValueError")
except ValueError as e:
    assert str(e) == "insufficient funds", f"The message should be 'insufficient funds', got {str(e)!r}"
# test: Catches the error and stores the message
assert message == "insufficient funds", f"message should be 'insufficient funds', got {message!r}"
assert "except ValueError" in source, "Catch the error with except ValueError ... as ..."
---hint
`if amount <= 0: raise ValueError("amount must be positive")`
---hint
To catch it: `try: withdraw(300, 500)` then `except ValueError as err: message = str(err)`.
---solution
def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise ValueError("insufficient funds")
    return balance - amount


try:
    withdraw(300, 500)
    message = ""
except ValueError as err:
    message = str(err)
print(message)
:::

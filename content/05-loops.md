## Why loops?

Imagine printing the numbers 1 to 1000. You *could* write 1000 `print` lines… or you could tell Python to **repeat** one line. That's a loop.

## The `for` loop

A `for` loop takes each item from a sequence, one at a time, stores it in a variable, and runs the indented block for it:

```python
for letter in "Python":
    print(letter)
```

```python
for planet in ["Mercury", "Venus", "Earth", "Mars"]:
    print(f"Hello, {planet}!")
```

## Counting with `range()`

`range()` produces a sequence of numbers, which is perfect for repeating something a fixed number of times. Like slicing, the stop value is **not included**:

```python
for i in range(5):            # 0, 1, 2, 3, 4
    print("Lap", i)
```

```python
print(list(range(1, 6)))       # start at 1, stop before 6
print(list(range(0, 20, 5)))   # step of 5
print(list(range(10, 0, -2)))  # counting down
```

### The accumulator pattern

A very common pattern: start a variable at zero (or empty) **before** the loop, and update it **inside** the loop.

```python
total = 0
for n in range(1, 101):
    total += n
print("1 + 2 + ... + 100 =", total)
```

```python
word = "banana"
count = 0
for ch in word:
    if ch == "a":
        count += 1
print(f"'{word}' has {count} a's")
```

## The `while` loop

A `while` loop keeps going **as long as** its condition is `True`. Use it when you don't know in advance how many repeats you need:

```python
balance = 1000
years = 0
while balance < 2000:
    balance *= 1.07        # 7% interest per year
    years += 1
print(f"Your money doubles after {years} years: ${balance:.2f}")
```

:::warn Infinite loops
If the condition never becomes `False`, the loop runs forever. Make sure something inside the loop moves it towards the end. If it happens here, press **■ Stop**, or wait: this site stops programs that run too long.
:::

## break and continue

- `break` leaves the loop immediately.
- `continue` skips the rest of this round and jumps to the next one.

```python
for n in range(1, 20):
    if n % 7 == 0:
        print(f"Found the first multiple of 7: {n}")
        break
```

```python
for n in range(1, 11):
    if n % 2 == 0:
        continue          # skip even numbers
    print(n, end=" ")
```

A common shape for "keep asking until it's right":

```python stdin=banana,cherry,python
secret = "python"
attempts = 0
while True:
    guess = input("Guess the word: ")
    attempts += 1
    if guess == secret:
        break
    print("Nope!")
print(f"Correct after {attempts} attempts!")
```

## Loops inside loops

```python
for row in range(1, 4):
    for col in range(1, 4):
        print(f"{row * col:3}", end="")
    print()   # end the row
```

## Two handy helpers: `ord()` and `chr()`

Every character has a number. `ord()` gives the number for a character, and `chr()` turns a number back into a character. You'll need them for the secret-code exercise below:

```python
print(ord("a"), ord("b"), ord("z"))
print(chr(97), chr(65))
print(chr(ord("a") + 3))      # 3 letters after 'a'
print((25 + 3) % 26)          # % wraps numbers around: handy for alphabets
```

:::book
- *Learn Python 3 the Hard Way*: Exercises 32–33 (loops and lists, while loops)
- *Head First Python*: Chapter 1 (for loops and range)
:::

## Exercises

:::exercise countdown | 🚀 Countdown to launch | 1
Print a countdown from **10 down to 1**, one number per line, followed by `Liftoff!`. Use a loop: no copy-pasting 10 prints!

```output
10
9
...
1
Liftoff!
```
---starter
# use range() with a negative step
print("Liftoff!")
---tests
# test: Prints 11 lines
assert len(lines) == 11, f"Expected 11 lines (10 numbers + Liftoff!), got {len(lines)}."
# test: Counts down from 10 to 1
assert lines[:10] == [str(n) for n in range(10, 0, -1)], f"The first 10 lines should be 10, 9, ..., 1. Got {lines[:10]}"
# test: Ends with Liftoff!
assert lines[-1] == "Liftoff!", f"The last line should be 'Liftoff!', got {lines[-1]!r}"
# test: Uses a loop
assert "for" in source or "while" in source, "Use a for or while loop."
---hint
`range(10, 0, -1)` gives 10, 9, 8, …, 1.
---hint
Print `Liftoff!` *after* the loop, so it isn't indented.
---solution
for n in range(10, 0, -1):
    print(n)
print("Liftoff!")
:::

:::exercise beep-boop | 🤖 Robot sensor alarm | 2
A robot counts from **1 to 30**. For each number it prints:

- `Beep` if the number is divisible by 3,
- `Boop` if it is divisible by 5,
- `BeepBoop` if it is divisible by **both** 3 and 5,
- otherwise the number itself.

So it starts `1, 2, Beep, 4, Boop, Beep, 7, …` (one per line). This is a famous interview puzzle in disguise!
---starter
for n in range(1, 31):
    print(n)
---tests
def want(n):
    if n % 15 == 0: return "BeepBoop"
    if n % 3 == 0: return "Beep"
    if n % 5 == 0: return "Boop"
    return str(n)
# test: Prints 30 lines
assert len(lines) == 30, f"Expected 30 lines, got {len(lines)}."
# test: Plain numbers are printed as numbers
for n in (1, 2, 4, 7, 29):
    assert lines[n - 1] == str(n), f"Line {n} should be {n!r}, got {lines[n - 1]!r}"
# test: Multiples of 3 say Beep
for n in (3, 6, 9, 27):
    assert lines[n - 1] == "Beep", f"Line {n} should be 'Beep', got {lines[n - 1]!r}"
# test: Multiples of 5 say Boop
for n in (5, 10, 20, 25):
    assert lines[n - 1] == "Boop", f"Line {n} should be 'Boop', got {lines[n - 1]!r}"
# test: Multiples of both say BeepBoop
for n in (15, 30):
    assert lines[n - 1] == "BeepBoop", f"Line {n} should be 'BeepBoop', got {lines[n - 1]!r}. Check for 'both' FIRST."
# test: Every line is right
assert lines == [want(n) for n in range(1, 31)], "Some line is still wrong."
---hint
"Divisible by 3" means `n % 3 == 0`.
---hint
Order matters: check "divisible by both" (`n % 15 == 0`) **before** checking 3 and 5 separately, or the both-case will never be reached.
---solution
for n in range(1, 31):
    if n % 15 == 0:
        print("BeepBoop")
    elif n % 3 == 0:
        print("Beep")
    elif n % 5 == 0:
        print("Boop")
    else:
        print(n)
:::

:::exercise collatz | 🌀 The Collatz explorer | 2
Pick any positive number `n` and repeat:

- if `n` is even, halve it (`n // 2`)
- if `n` is odd, make it `3 * n + 1`

Mathematicians believe you **always** reach 1 eventually, but nobody has ever proven it! Starting at 6: 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1, which is **8 steps**, and the highest value reached (the **peak**) was 16.

Write a `while` loop that computes `steps` and `peak` for `start = 27`, then prints:

```output
27 reaches 1 after 111 steps (peak 9232)
```

The checker tries other starting numbers too.
---starter
start = 27

n = start
steps = 0
peak = start

print(f"{start} reaches 1 after {steps} steps (peak {peak})")
---tests
import re

def rerun(s):
    src = re.sub(r"^start\s*=.*$", f"start = {s}", source, count=1, flags=re.M)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env["steps"], env["peak"]
# test: 27 takes 111 steps
assert steps == 111, f"For 27, steps should be 111, got {steps}."
# test: 27 peaks at 9232
assert peak == 9232, f"For 27, peak should be 9232, got {peak}."
# test: Works for 6 (8 steps, peak 16)
assert rerun(6) == (8, 16), f"For 6 expected (8 steps, peak 16), got {rerun(6)}."
# test: Works for 1 (already there: 0 steps)
assert rerun(1) == (0, 1), f"For 1 expected (0 steps, peak 1), got {rerun(1)}."
# test: Works for 97
assert rerun(97) == (118, 9232), f"For 97 expected (118, 9232), got {rerun(97)}."
# test: Prints the summary
assert "27 reaches 1 after 111 steps (peak 9232)" in output, "Print the summary line in the format shown."
---hint
Loop `while n != 1:` and inside, use `if n % 2 == 0:` to decide what to do.
---hint
After changing `n`, add 1 to `steps`, and if `n > peak`, update `peak = n`.
---solution
start = 27

n = start
steps = 0
peak = start
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    steps += 1
    if n > peak:
        peak = n

print(f"{start} reaches 1 after {steps} steps (peak {peak})")
:::

:::exercise caesar | 🔐 Caesar's secret code | 3
Julius Caesar hid his messages by shifting every letter a few places along the alphabet. With a shift of 3: `a → d`, `b → e`, …, `x → a`, `y → b`, `z → c` (it wraps around).

Build the string `secret` by shifting every letter in `message` by `shift`:

- lowercase letters stay lowercase, UPPERCASE stay uppercase
- anything that isn't a letter (spaces, punctuation, digits) is kept as it is

`"Attack at dawn!"` with shift 3 becomes `"Dwwdfn dw gdzq!"`. Use `ord()`, `chr()` and `%` from the lesson above.
---starter
message = "Attack at dawn!"
shift = 3

secret = ""
for ch in message:
    secret += ch      # change this: shift the letters

print(secret)
---tests
import re

def rerun(msg, s):
    src = re.sub(r"^message\s*=.*$", f"message = {msg!r}", source, count=1, flags=re.M)
    src = re.sub(r"^shift\s*=.*$", f"shift = {s}", src, count=1, flags=re.M)
    env = {"print": lambda *a, **k: None}
    exec(src, env)
    return env["secret"]
# test: "Attack at dawn!" → "Dwwdfn dw gdzq!"
assert secret == "Dwwdfn dw gdzq!", f"Expected 'Dwwdfn dw gdzq!' but got {secret!r}"
# test: Letters wrap around (xyz → abc)
assert rerun("xyz XYZ", 3) == "abc ABC", f"'xyz XYZ' with shift 3 should be 'abc ABC', got {rerun('xyz XYZ', 3)!r}"
# test: ROT13 works
assert rerun("Hello, World!", 13) == "Uryyb, Jbeyq!", f"'Hello, World!' with shift 13 should be 'Uryyb, Jbeyq!', got {rerun('Hello, World!', 13)!r}"
# test: Digits and symbols are unchanged
assert rerun("Room 101 @ 9pm", 1) == "Sppn 101 @ 9qn", f"Got {rerun('Room 101 @ 9pm', 1)!r}"
# test: Prints the secret message
assert "Dwwdfn dw gdzq!" in output, "Print the secret message."
---hint
For a lowercase letter: its position in the alphabet is `ord(ch) - ord("a")` (0 for a, 25 for z).
---hint
New position = `(position + shift) % 26`. Turn it back into a letter with `chr(ord("a") + new_position)`.
---hint
Use `ch.islower()` and `ch.isupper()` to decide which alphabet to use (base `"a"` or `"A"`). Otherwise just add `ch` unchanged.
---solution
message = "Attack at dawn!"
shift = 3

secret = ""
for ch in message:
    if ch.islower():
        base = ord("a")
        secret += chr(base + (ord(ch) - base + shift) % 26)
    elif ch.isupper():
        base = ord("A")
        secret += chr(base + (ord(ch) - base + shift) % 26)
    else:
        secret += ch

print(secret)
:::

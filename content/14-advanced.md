## Functions are objects

In Python a function is a value like any other: you can store it in a variable, put it in a list, pass it to another function, or return it from one.

```python
def shout(text):
    return text.upper() + "!"

def whisper(text):
    return text.lower() + "..."

yell = shout                 # no parentheses: the function itself
print(yell("hello"))

for style in [shout, whisper]:
    print(style("Python"))

def apply_twice(func, value):
    return func(func(value))
print(apply_twice(lambda x: x * 3, 2))
```

## Closures: functions that remember

A function defined **inside** another function can use the outer function's variables, and it *remembers* them even after the outer function has finished:

```python
def make_multiplier(factor):
    def multiply(x):
        return x * factor     # 'factor' is remembered
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(10), triple(10))
```

To **change** a remembered variable (not just read it), declare it `nonlocal`:

```python
def make_tally():
    count = 0
    def tally():
        nonlocal count
        count += 1
        return count
    return tally

clicks = make_tally()
clicks(); clicks()
print(clicks())
```

## *args and **kwargs

`*args` collects any extra **positional** arguments into a tuple. `**kwargs` collects any extra **keyword** arguments into a dict:

```python
def describe(*args, **kwargs):
    print("args:", args)
    print("kwargs:", kwargs)

describe(1, 2, 3, colour="red", size="L")

def make_sentence(*words, sep=" ", end="."):
    return sep.join(words) + end
print(make_sentence("Python", "is", "fun"))
print(make_sentence("a", "b", "c", sep="-", end="!"))
```

## Decorators

A **decorator** is a function that takes a function and returns a new, *enhanced* version of it. This is how you add the same behaviour (timing, logging, checking) to many functions without editing them:

```python
import functools, time

def timer(func):
    @functools.wraps(func)            # keep the original name and docstring
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        ms = (time.perf_counter() - start) * 1000
        print(f"{func.__name__} took {ms:.1f} ms")
        return result
    return wrapper

@timer                                # same as: slow_sum = timer(slow_sum)
def slow_sum(n):
    return sum(i * i for i in range(n))

print(slow_sum(300_000))
print(slow_sum.__name__)
```

The `@timer` line is just a nicer way to write `slow_sum = timer(slow_sum)`.

### Decorators with arguments

To give a decorator options, add **one more layer**: a function that *returns* a decorator:

```python
import functools

def repeat(times):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def cheer(name):
    print(f"Go {name}!")

cheer("team")
```

### Built-in decorators worth knowing

```python
from functools import lru_cache

@lru_cache(maxsize=None)          # remember results: instant repeats
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(150))                   # impossibly slow without the cache!


class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property                     # use like an attribute, computed on demand
    def fahrenheit(self):
        return self.celsius * 9 / 5 + 32

t = Temperature(25)
print(t.fahrenheit)
```

## Context managers: the `with` statement

You've already used `with open(...)`, which guarantees the file is closed. Any object with `__enter__` and `__exit__` methods works with `with`: setup happens on entry and clean-up on exit, **even if an error occurs**.

```python
class Banner:
    def __init__(self, title):
        self.title = title

    def __enter__(self):
        print(f"===== {self.title} =====")
        return self                    # this becomes the 'as' variable

    def __exit__(self, exc_type, exc, tb):
        print("=" * (len(self.title) + 12))
        return False                   # don't hide exceptions

with Banner("REPORT"):
    print("All systems nominal.")
```

The `contextlib` module makes it even easier: write a generator that does setup, `yield`s, then cleans up:

```python
from contextlib import contextmanager
import time

@contextmanager
def stopwatch(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start:.4f} s")

with stopwatch("sorting"):
    sorted(range(200_000, 0, -1))
```

:::book
- *Head First Python*: Chapter 9 (the context management protocol: hooking into Python's with statement) and Chapter 10 (function decorators: wrapping functions)
- *Python for Data Analysis*: Ch. 3, "Functions Are Objects"
:::

## Exercises

:::exercise counter-closure | 🧮 Click counter factory | 2
Write `make_counter(start=0, step=1)` that **returns a function**. Each time that function is called it returns the next number:

```python static
c = make_counter()
c(), c(), c()        # → 1, 2, 3
by_ten = make_counter(100, 10)
by_ten(), by_ten()   # → 110, 120
```

Each counter must remember its own count independently. Use a closure with `nonlocal`, not a global variable.
---starter
def make_counter(start=0, step=1):
    pass


c = make_counter()
print(c(), c(), c())
---tests
# test: Counts 1, 2, 3
c = make_counter()
assert [c(), c(), c()] == [1, 2, 3], "A default counter should give 1, 2, 3"
# test: Custom start and step
t = make_counter(100, 10)
assert [t(), t()] == [110, 120], "make_counter(100, 10) should give 110, 120"
# test: Counters are independent
a, b = make_counter(), make_counter()
a(); a(); a()
assert b() == 1, "Calling one counter must not affect another."
# test: No global variables
assert "global" not in source, "Use nonlocal inside the inner function instead of global."
---hint
Inside `make_counter`: create `count = start`, then define `def tick():` and `return tick` (no parentheses!).
---hint
Inside `tick`: `nonlocal count`, then `count += step` and `return count`.
---solution
def make_counter(start=0, step=1):
    count = start

    def tick():
        nonlocal count
        count += step
        return count

    return tick


c = make_counter()
print(c(), c(), c())
:::

:::exercise count-calls | 📊 The call-counting decorator | 2
Write a decorator `count_calls` that keeps track of how many times a function has been called, storing the number in a `.calls` attribute **on the decorated function**:

```python static
@count_calls
def hello():
    return "hi"

hello(); hello()
hello.calls    # → 2
```

The wrapped function must still return the original result and accept any arguments. Use `functools.wraps` so its `__name__` stays the same.
---starter
import functools


def count_calls(func):
    return func


@count_calls
def add(a, b):
    return a + b


print(add(2, 3), add(1, 1))
print(add.calls)
---tests
# test: Counts calls
@count_calls
def f(x):
    return x * 2
assert f.calls == 0, "Before any call, .calls should be 0."
f(1); f(2); f(3)
assert f.calls == 3, f"After 3 calls, .calls should be 3, got {f.calls}"
# test: Still returns the result
assert f(21) == 42, "The decorated function must return the original result."
# test: Works with any arguments
@count_calls
def g(*args, **kwargs):
    return len(args) + len(kwargs)
assert g(1, 2, x=3) == 3 and g.calls == 1, "The wrapper should pass on *args and **kwargs."
# test: Keeps the function's name
assert f.__name__ == "f", f"__name__ should stay 'f', got {f.__name__!r}. Use @functools.wraps(func)."
# test: Each function has its own counter
assert g.calls == 1 and f.calls == 4, "Each decorated function needs its own count."
---hint
Define `wrapper(*args, **kwargs)` inside `count_calls`, set `wrapper.calls = 0` before returning it.
---hint
Inside the wrapper: `wrapper.calls += 1` and then `return func(*args, **kwargs)`.
---solution
import functools


def count_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper


@count_calls
def add(a, b):
    return a + b


print(add(2, 3), add(1, 1))
print(add.calls)
:::

:::exercise retry | 🔁 The never-give-up decorator | 3
Network calls sometimes fail at random. Write a decorator **with an argument**, `retry(times)`, that re-runs the function when it raises an exception:

- try up to `times` attempts in total
- return the result of the first attempt that succeeds
- if **every** attempt fails, re-raise the **last** exception
- store how many attempts the last call needed in `wrapper.attempts`

The `flaky_download` function below fails twice before succeeding.
---starter
import functools


def retry(times):
    def decorator(func):
        return func
    return decorator


tries = 0

@retry(5)
def flaky_download():
    global tries
    tries += 1
    if tries < 3:
        raise ConnectionError(f"attempt {tries} failed")
    return "downloaded!"


print(flaky_download())
---tests
# test: Succeeds after a few failures
state = {"n": 0}
@retry(5)
def sometimes():
    state["n"] += 1
    if state["n"] < 3:
        raise ConnectionError("nope")
    return "ok"
assert sometimes() == "ok", "The decorated function should eventually return 'ok'."
assert state["n"] == 3 and sometimes.attempts == 3, f"It should take 3 attempts; attempts = {getattr(sometimes, 'attempts', None)}"
# test: Gives up after `times` attempts and re-raises
calls = {"n": 0}
@retry(4)
def always_fails():
    calls["n"] += 1
    raise TimeoutError(f"fail {calls['n']}")
try:
    always_fails()
    raise AssertionError("always_fails() should raise after 4 attempts")
except TimeoutError as e:
    assert calls["n"] == 4, f"It should try exactly 4 times, tried {calls['n']}"
    assert str(e) == "fail 4", "Re-raise the LAST exception."
# test: A working function runs once
ran = {"n": 0}
@retry(3)
def fine(x):
    ran["n"] += 1
    return x + 1
assert fine(1) == 2 and ran["n"] == 1 and fine.attempts == 1, "A function that works should run only once."
# test: Keeps the name
assert fine.__name__ == "fine", "Use functools.wraps."
---hint
Three layers: `retry(times)` returns `decorator(func)`, which returns `wrapper(*args, **kwargs)`.
---hint
Inside the wrapper: `for attempt in range(1, times + 1):` then `try: result = func(*args, **kwargs)` … on success set `wrapper.attempts = attempt` and `return result`.
---hint
In `except Exception as err:` remember `last_error = err`. After the loop: `raise last_error`.
---solution
import functools


def retry(times):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            last_error = None
            for attempt in range(1, times + 1):
                wrapper.attempts = attempt
                try:
                    return func(*args, **kwargs)
                except Exception as err:
                    last_error = err
            raise last_error
        wrapper.attempts = 0
        return wrapper
    return decorator


tries = 0

@retry(5)
def flaky_download():
    global tries
    tries += 1
    if tries < 3:
        raise ConnectionError(f"attempt {tries} failed")
    return "downloaded!"


print(flaky_download(), "after", flaky_download.attempts, "attempts")
:::

:::exercise html-tag | 🏷️ HTML tag context manager | 2
Write a context manager class `Tag` that prints an HTML opening tag when the `with` block starts and the closing tag when it ends. Nested tags should be **indented by 2 spaces per level**. Keep the current depth in a **class attribute** `Tag.depth`.

```python static
with Tag("html"):
    with Tag("body"):
        with Tag("h1"):
            Tag.text("Hello!")
```

prints:

```output
<html>
  <body>
    <h1>
      Hello!
    </h1>
  </body>
</html>
```

`Tag.text(s)` is a `@staticmethod` that prints `s` at the current indentation. The closing tag must be printed **even if an exception happens** inside the block.
---starter
class Tag:
    depth = 0

    def __init__(self, name):
        self.name = name


with Tag("html"):
    with Tag("body"):
        with Tag("h1"):
            Tag.text("Hello!")
---tests
want = ["<html>", "  <body>", "    <h1>", "      Hello!", "    </h1>", "  </body>", "</html>"]
# test: Prints nested, indented tags
def page():
    with Tag("html"):
        with Tag("body"):
            with Tag("h1"):
                Tag.text("Hello!")
out = capture_output(page).rstrip("\n").split("\n")
assert out == want, "Expected:\n" + "\n".join(want) + "\nGot:\n" + "\n".join(out)
# test: Depth goes back to 0
assert Tag.depth == 0, f"After the blocks finish, Tag.depth should be 0, got {Tag.depth}"
# test: Closing tag printed even after an error
def broken():
    try:
        with Tag("div"):
            raise RuntimeError("boom")
    except RuntimeError:
        pass
out = capture_output(broken).rstrip("\n").split("\n")
assert out == ["<div>", "</div>"], f"Even when an error happens, </div> must be printed. Got {out}"
assert Tag.depth == 0, "Depth must be restored after an error."
# test: Errors are not swallowed
try:
    with Tag("p"):
        raise KeyError("x")
    raise AssertionError("The KeyError inside the block should not be hidden; __exit__ should return False.")
except KeyError:
    pass
---hint
`__enter__`: print `"  " * Tag.depth + f"<{self.name}>"`, then `Tag.depth += 1`.
---hint
`__exit__(self, exc_type, exc, tb)`: first `Tag.depth -= 1`, then print the closing tag at that indentation, then `return False`.
---hint
```python static
@staticmethod
def text(s):
    print("  " * Tag.depth + s)
```
---solution
class Tag:
    depth = 0

    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("  " * Tag.depth + f"<{self.name}>")
        Tag.depth += 1
        return self

    def __exit__(self, exc_type, exc, tb):
        Tag.depth -= 1
        print("  " * Tag.depth + f"</{self.name}>")
        return False

    @staticmethod
    def text(s):
        print("  " * Tag.depth + s)


with Tag("html"):
    with Tag("body"):
        with Tag("h1"):
            Tag.text("Hello!")
:::

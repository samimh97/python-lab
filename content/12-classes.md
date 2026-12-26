## Objects: data + behaviour

Everything in Python is an **object**: a bundle of **data** (attributes) and **behaviour** (methods). A string object holds text and knows how to `.upper()` itself. A list holds items and knows how to `.append()`.

A **class** is a blueprint for making your own kind of object. Each object made from it is an **instance**.

```python
class Dog:
    def __init__(self, name, breed):
        self.name = name          # attributes: data stored on THIS dog
        self.breed = breed
        self.tricks = []

    def learn(self, trick):       # a method: behaviour
        self.tricks.append(trick)

    def show_off(self):
        return f"{self.name} the {self.breed} can: {', '.join(self.tricks) or 'nothing yet'}"


rex = Dog("Rex", "beagle")        # create an instance
fido = Dog("Fido", "poodle")
rex.learn("sit")
rex.learn("roll over")
print(rex.show_off())
print(fido.show_off())
print(rex.name, type(rex))
```

### What is `self`?

`__init__` runs automatically when an object is created: it sets up the starting attributes. `self` is the particular object a method is working on. When you write `rex.learn("sit")`, Python actually calls `Dog.learn(rex, "sit")`, so inside the method `self` *is* `rex`. Every method's first parameter is `self`.

## Class attributes

Attributes set on the class itself are **shared** by all instances:

```python
class Robot:
    population = 0                 # shared by all robots

    def __init__(self, name):
        self.name = name
        Robot.population += 1

    def __del__(self):
        Robot.population -= 1

r1 = Robot("R2")
r2 = Robot("C3")
print(Robot.population, "robots built")
```

## Special ("dunder") methods

Methods with double underscores let your objects work with Python's built-in syntax. `__str__` controls `print()`, `__repr__` controls how the object looks in the console and in lists, `__eq__` controls `==`, `__len__` controls `len()`, `__add__` controls `+`:

```python
class Money:
    def __init__(self, amount, currency="EUR"):
        self.amount = amount
        self.currency = currency

    def __str__(self):
        return f"{self.amount:.2f} {self.currency}"

    def __repr__(self):
        return f"Money({self.amount}, {self.currency!r})"

    def __add__(self, other):
        if self.currency != other.currency:
            raise ValueError("can't add different currencies")
        return Money(self.amount + other.amount, self.currency)

    def __eq__(self, other):
        return self.amount == other.amount and self.currency == other.currency


lunch = Money(12.5)
coffee = Money(3)
print(lunch + coffee)            # uses __add__ then __str__
print([lunch, coffee])           # lists show __repr__
print(Money(5) == Money(5.0))    # uses __eq__
```

## Inheritance: "is-a" relationships

A class can **inherit** from another, reusing its code and adding or changing parts. `super()` calls the parent's version of a method:

```python
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

    def introduce(self):
        return f"I am {self.name} and I say {self.speak()}"


class Cat(Animal):
    def speak(self):              # override the parent's method
        return "Meow"


class Lion(Cat):
    def __init__(self, name, pride):
        super().__init__(name)    # let Animal set up the name
        self.pride = pride

    def speak(self):
        return super().speak().upper() + "!!! (roar)"


for a in [Animal("Thing"), Cat("Tom"), Lion("Simba", "Pride Rock")]:
    print(a.introduce())
print(isinstance(Lion("x", "y"), Animal))
```

:::tip Inheritance vs composition
Inheritance says **is-a** (a Lion *is a* Cat). Composition says **has-a**: a `Car` *has an* `Engine`, so store an `Engine` object as an attribute instead of inheriting from it. When in doubt, prefer composition: it's simpler and more flexible.
:::

## dataclasses: less typing

For classes that mostly hold data, the `dataclass` decorator writes `__init__`, `__repr__` and `__eq__` for you:

```python
from dataclasses import dataclass, field

@dataclass
class Sample:
    name: str
    temperature: float
    readings: list = field(default_factory=list)

    def mean(self):
        return sum(self.readings) / len(self.readings)

s = Sample("TiO2-A", 25.0, [1.21, 1.25, 1.19])
print(s)
print(round(s.mean(), 3))
```

:::book
- *Learn Python 3 the Hard Way*: Exercises 40–44 (modules, classes and objects; is-a, has-a; inheritance versus composition)
- *Head First Python*: Chapter 8 (a little bit of class: abstracting behaviour and state)
:::

## Exercises

:::exercise virtual-pet | 🐣 Virtual pet | 2
Build a `Pet` class for a tiny virtual-pet game:

- `Pet(name)` starts with `hunger = 5` and `happiness = 5`
- `feed()` lowers `hunger` by 3, but never below **0**
- `play()` raises `happiness` by 2, never above **10**, and makes the pet hungrier: `hunger` + 1, never above **10**
- `mood()` **returns** a string:
  - `"Rex is hungry!"` if hunger is 7 or more
  - otherwise `"Rex is happy!"` if happiness is 7 or more
  - otherwise `"Rex is bored."`
---starter
class Pet:
    def __init__(self, name):
        self.name = name


rex = Pet("Rex")
print(rex.name)
---tests
# test: A new pet starts at 5 and 5
p = Pet("Rex")
assert p.name == "Rex" and p.hunger == 5 and p.happiness == 5, "A new Pet should have name, hunger=5 and happiness=5."
# test: feed() lowers hunger, not below 0
p.feed(); assert p.hunger == 2, f"After one feed, hunger should be 2, got {p.hunger}"
p.feed(); assert p.hunger == 0, f"Hunger should never go below 0, got {p.hunger}"
# test: play() raises happiness (max 10) and hunger (max 10)
q = Pet("Mia")
for _ in range(4):
    q.play()
assert q.happiness == 10, f"After 4 plays, happiness should be capped at 10, got {q.happiness}"
assert q.hunger == 9, f"After 4 plays, hunger should be 9, got {q.hunger}"
q.play(); q.play()
assert q.hunger == 10, f"Hunger should be capped at 10, got {q.hunger}"
# test: mood() reports hunger first
assert q.mood() == "Mia is hungry!", f"With hunger 10, mood() should be 'Mia is hungry!', got {q.mood()!r}"
q.feed(); q.feed()
assert q.mood() == "Mia is happy!", f"With hunger 4 and happiness 10, mood() should be 'Mia is happy!', got {q.mood()!r}"
# test: A fresh pet is bored
assert Pet("Bo").mood() == "Bo is bored.", "A fresh pet (5, 5) should be bored."
# test: Each pet has its own state
a, b = Pet("A"), Pet("B")
a.feed()
assert b.hunger == 5, "Feeding one pet must not change another. Store state on self."
---hint
In `__init__`: `self.hunger = 5` and `self.happiness = 5`.
---hint
"Never below 0": `self.hunger = max(0, self.hunger - 3)`. "Never above 10": `min(10, ...)`.
---solution
class Pet:
    def __init__(self, name):
        self.name = name
        self.hunger = 5
        self.happiness = 5

    def feed(self):
        self.hunger = max(0, self.hunger - 3)

    def play(self):
        self.happiness = min(10, self.happiness + 2)
        self.hunger = min(10, self.hunger + 1)

    def mood(self):
        if self.hunger >= 7:
            return f"{self.name} is hungry!"
        if self.happiness >= 7:
            return f"{self.name} is happy!"
        return f"{self.name} is bored."


rex = Pet("Rex")
rex.play()
print(rex.mood())
:::

:::exercise bank-account | 💳 Bank account | 2
Write a `BankAccount` class:

- `BankAccount(owner, balance=0)`
- `deposit(amount)` adds money. If `amount <= 0`, raise `ValueError`
- `withdraw(amount)` removes money. If `amount <= 0` **or** more than the balance, raise `ValueError`
- every successful deposit or withdrawal is recorded in `self.history` as a tuple, like `("deposit", 50)` or `("withdraw", 20)`
- `str(account)` gives `"Ada: 130.00 EUR"`, the balance with 2 decimals
---starter
class BankAccount:
    pass


acct = BankAccount("Ada", 100)
print(acct)
---tests
# test: Opening balance
a = BankAccount("Ada", 100)
assert a.owner == "Ada" and a.balance == 100, "BankAccount('Ada', 100) should store owner and balance."
assert BankAccount("Bob").balance == 0, "The default balance should be 0."
# test: Deposit and withdraw
a.deposit(50); a.withdraw(20)
assert a.balance == 130, f"100 + 50 − 20 should leave 130, got {a.balance}"
# test: History is recorded
assert a.history == [("deposit", 50), ("withdraw", 20)], f"history should be [('deposit', 50), ('withdraw', 20)], got {a.history}"
# test: Bad amounts raise ValueError
for action, amt in (("deposit", 0), ("deposit", -5), ("withdraw", -1), ("withdraw", 1000)):
    try:
        getattr(a, action)(amt)
        raise AssertionError(f"{action}({amt}) should raise ValueError")
    except ValueError:
        pass
assert a.balance == 130 and len(a.history) == 2, "Failed operations must not change the balance or history."
# test: Prints nicely
assert str(a) == "Ada: 130.00 EUR", f"str(account) should be 'Ada: 130.00 EUR', got {str(a)!r}"
# test: Accounts don't share history
b = BankAccount("Cy"); b.deposit(1)
assert len(a.history) == 2 and b.history == [("deposit", 1)], "Each account needs its own history list (create it in __init__)."
---hint
In `__init__`: `self.owner = owner`, `self.balance = balance`, `self.history = []`.
---hint
Check first, then change: `if amount <= 0: raise ValueError("amount must be positive")`, then `self.balance += amount` and `self.history.append(("deposit", amount))`.
---hint
`def __str__(self): return f"{self.owner}: {self.balance:.2f} EUR"`
---solution
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self.history = []

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance += amount
        self.history.append(("deposit", amount))

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        self.history.append(("withdraw", amount))

    def __str__(self):
        return f"{self.owner}: {self.balance:.2f} EUR"


acct = BankAccount("Ada", 100)
acct.deposit(30)
print(acct)
:::

:::exercise vectors | 🧭 Vector maths for a space game | 3
Spaceships in a 2-D game move with **vectors**. Write a `Vector` class with `x` and `y`, so that:

- `Vector(1, 2) + Vector(3, 4)` gives `Vector(4, 6)` (`__add__`)
- `Vector(5, 5) - Vector(1, 2)` gives `Vector(4, 3)` (`__sub__`)
- `Vector(1, 2) * 3` gives `Vector(3, 6)`: multiplying by a number (`__mul__`)
- `Vector(1, 2) == Vector(1, 2)` is `True` (`__eq__`)
- `repr(Vector(1, 2))` is `"Vector(1, 2)"` (`__repr__`)
- `Vector(3, 4).length()` returns `5.0`
---starter
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y


ship = Vector(0, 0)
velocity = Vector(2, 1)
print(ship, velocity)
---tests
# test: Addition
assert Vector(1, 2) + Vector(3, 4) == Vector(4, 6), "Vector(1, 2) + Vector(3, 4) should equal Vector(4, 6)"
# test: Subtraction
assert Vector(5, 5) - Vector(1, 2) == Vector(4, 3), "Vector(5, 5) - Vector(1, 2) should equal Vector(4, 3)"
# test: Multiplying by a number
assert Vector(1, 2) * 3 == Vector(3, 6), "Vector(1, 2) * 3 should equal Vector(3, 6)"
# test: Equality compares values
assert Vector(1, 2) == Vector(1, 2) and not (Vector(1, 2) == Vector(2, 1)), "== should compare x and y"
# test: repr looks like code
assert repr(Vector(1, 2)) == "Vector(1, 2)", f"repr should be 'Vector(1, 2)', got {repr(Vector(1, 2))!r}"
# test: length()
assert Vector(3, 4).length() == 5.0, "Vector(3, 4).length() should be 5.0"
# test: Operations return new vectors
v = Vector(1, 1); w = v + Vector(1, 1)
assert v == Vector(1, 1) and isinstance(w, Vector), "+ should return a NEW Vector and not change the original."
---hint
`def __add__(self, other): return Vector(self.x + other.x, self.y + other.y)`
---hint
`__mul__(self, k)` receives the number `k`: `return Vector(self.x * k, self.y * k)`.
---hint
`length()` is `math.hypot(self.x, self.y)` or `(self.x ** 2 + self.y ** 2) ** 0.5`.
---solution
import math


class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        return Vector(self.x - other.x, self.y - other.y)

    def __mul__(self, k):
        return Vector(self.x * k, self.y * k)

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def length(self):
        return math.hypot(self.x, self.y)


ship = Vector(0, 0)
velocity = Vector(2, 1)
for tick in range(3):
    ship = ship + velocity
print(ship, ship.length())
:::

:::exercise shapes | 🔷 A family of shapes | 2
Use **inheritance** to build shapes:

- `Shape` has a method `area()` that returns `0`, and `describe()` that returns `"Circle with area 78.54"`: the class name (`type(self).__name__`) and the area rounded to 2 decimals
- `Rectangle(width, height)` inherits from `Shape` and overrides `area()`
- `Square(side)` inherits from **`Rectangle`** and uses `super().__init__(side, side)`, with no `area()` of its own
- `Circle(radius)` inherits from `Shape` and overrides `area()` using `math.pi`

`describe()` must be written **only once**, in `Shape`.
---starter
import math


class Shape:
    def area(self):
        return 0


shapes = []
for s in shapes:
    print(s.describe())
---tests
# test: Rectangle area
assert Rectangle(3, 4).area() == 12, "Rectangle(3, 4).area() should be 12"
# test: Square is a Rectangle
sq = Square(5)
assert sq.area() == 25 and isinstance(sq, Rectangle), "Square(5) should be a Rectangle with area 25"
assert "area" not in Square.__dict__, "Square should reuse Rectangle's area() via super().__init__(side, side)."
# test: Circle area
assert abs(Circle(1).area() - math.pi) < 1e-9, "Circle(1).area() should be π"
# test: describe() uses the class name
assert Circle(5).describe() == "Circle with area 78.54", f"Got {Circle(5).describe()!r}"
assert Square(2).describe() == "Square with area 4", f"Got {Square(2).describe()!r}"
assert Rectangle(1.5, 2).describe() == "Rectangle with area 3.0", f"Got {Rectangle(1.5, 2).describe()!r}"
# test: describe() is only defined in Shape
for cls in (Rectangle, Square, Circle):
    assert "describe" not in cls.__dict__, f"{cls.__name__} should inherit describe() from Shape."
---hint
`class Rectangle(Shape):` with `__init__(self, width, height)` storing both, and `area()` returning `self.width * self.height`.
---hint
`class Square(Rectangle):` needs only `def __init__(self, side): super().__init__(side, side)`.
---hint
In `Shape`: `def describe(self): return f"{type(self).__name__} with area {round(self.area(), 2)}"`.
---solution
import math


class Shape:
    def area(self):
        return 0

    def describe(self):
        return f"{type(self).__name__} with area {round(self.area(), 2)}"


class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height


class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)


class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return math.pi * self.radius ** 2


shapes = [Rectangle(3, 4), Square(5), Circle(5)]
for s in shapes:
    print(s.describe())
:::

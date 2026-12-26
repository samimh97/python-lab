## Why NumPy?

Python lists are flexible, but slow for maths on millions of numbers. **NumPy** gives you the **array**: a grid of numbers, all of the same type, stored compactly, with maths that runs at the speed of compiled C. Almost every scientific Python library (pandas, matplotlib, scikit-learn, SciPy) is built on NumPy.

:::note First run
The first time you `import numpy` on this site it downloads (a few MB). After that it's instant.
:::

```python
import numpy as np        # the universal nickname

a = np.array([1, 2, 3, 4, 5])
print(a)
print(a * 10)             # maths on EVERY element at once
print(a + a)
print(a ** 2)
print(np.sqrt(a))
print(a.sum(), a.mean(), a.max())
```

Compare that with a list, where `[1, 2, 3] * 10` repeats the list ten times! This "whole array at once" style is called **vectorisation**: no loops needed.

### See the speed difference

```python
import numpy as np, time

n = 1_000_000
data = list(range(n))
arr = np.arange(n)

t = time.perf_counter(); total = sum(x * x for x in data); t_list = time.perf_counter() - t
t = time.perf_counter(); total = (arr * arr).sum(); t_np = time.perf_counter() - t
print(f"list: {t_list * 1000:.1f} ms   numpy: {t_np * 1000:.1f} ms   ({t_list / t_np:.0f}x faster)")
```

## Creating arrays

```python
import numpy as np

print(np.arange(0, 10, 2))          # like range(), but an array
print(np.linspace(0, 1, 5))         # 5 evenly spaced points from 0 to 1, inclusive
print(np.zeros(3), np.ones(3))
print(np.full(4, 7.5))

grid = np.array([[1, 2, 3],
                 [4, 5, 6]])
print(grid)
print("shape:", grid.shape, " ndim:", grid.ndim, " size:", grid.size, " dtype:", grid.dtype)
print(np.arange(12).reshape(3, 4))  # reshape into 3 rows × 4 columns
```

## Indexing, slicing and masks

1-D arrays index like lists. 2-D arrays take `[row, column]`:

```python
import numpy as np

m = np.arange(1, 13).reshape(3, 4)
print(m)
print(m[0, 2])      # row 0, column 2
print(m[1])         # whole row 1
print(m[:, 0])      # whole column 0
print(m[:2, 1:3])   # rows 0-1, columns 1-2
```

The superpower: **boolean masks**. A comparison gives an array of True/False, which you can use to *select* elements:

```python
import numpy as np

temps = np.array([18.5, 22.1, 31.4, 29.9, 33.0, 25.2, 30.5])
hot = temps > 30
print(hot)
print(temps[hot])                 # only the hot days
print(hot.sum(), "hot days")      # True counts as 1
print(temps[(temps > 20) & (temps < 30)])   # & = and, | = or (use brackets!)
print(np.where(temps > 30, "HOT", "ok"))    # choose per element
temps[temps > 32] = 32            # cap values in place
print(temps)
```

## Statistics and axes

```python
import numpy as np

scores = np.array([[80, 92, 75],     # each row is a student,
                   [65, 70, 88],     # each column is a test
                   [90, 85, 95]])
print("overall mean:", scores.mean())
print("per test (down columns):", scores.mean(axis=0))
print("per student (across rows):", scores.mean(axis=1))
print("best student:", scores.mean(axis=1).argmax())   # index of the max
print("std of each test:", scores.std(axis=0).round(2))
print(np.median(scores), np.percentile(scores, 90))
```

`axis=0` collapses the rows (giving one value per column). `axis=1` collapses the columns (one value per row).

## Broadcasting

When shapes differ, NumPy **stretches** the smaller one to match where it makes sense. A single number is broadcast to every element; a row can be broadcast to every row:

```python
import numpy as np

prices = np.array([[10.0, 20.0, 30.0],
                   [15.0, 25.0, 35.0]])
discount = np.array([0.9, 0.8, 1.0])   # one factor per column
print(prices * discount)
print(prices - prices.mean(axis=0))    # centre each column
```

## Random numbers

```python
import numpy as np

rng = np.random.default_rng(seed=42)   # a reproducible random generator
print(rng.integers(1, 7, size=10))     # 10 dice rolls
print(rng.random(3))                   # uniform 0–1
noise = rng.normal(loc=0, scale=1, size=100_000)
print(noise.mean().round(3), noise.std().round(3))   # ≈ 0 and ≈ 1
```

:::book
- *Python for Data Analysis*: Ch. 4, "NumPy Basics: Arrays and Vectorized Computation" (creating ndarrays, arithmetic, indexing, boolean indexing, statistical methods, random walks)
:::

## Exercises

:::exercise heatwave | 🌡️ Heatwave report | 1
Here are two weeks of daily maximum temperatures (°C). **Without any loops**, compute:

- `fahrenheit`: the array converted to °F
- `hot_days`: how many days were above 30 °C (an int)
- `hottest_day`: the **day number** of the hottest day, counting from 1
- `average`: the mean temperature rounded to 1 decimal (a float)
- `above_average`: an array of the temperatures that were above the mean
---starter
import numpy as np

temps = np.array([24.1, 26.3, 29.8, 31.2, 33.5, 34.0, 32.7,
                  28.9, 27.4, 30.6, 31.9, 29.2, 26.0, 25.5])

fahrenheit = None
hot_days = 0
hottest_day = 0
average = 0.0
above_average = None
---tests
import numpy as _np
t = _np.array([24.1, 26.3, 29.8, 31.2, 33.5, 34.0, 32.7, 28.9, 27.4, 30.6, 31.9, 29.2, 26.0, 25.5])
# test: Converts to Fahrenheit
assert isinstance(fahrenheit, _np.ndarray) and _np.allclose(fahrenheit, t * 9 / 5 + 32), "fahrenheit should be an array: temps * 9 / 5 + 32"
# test: Counts hot days
assert hot_days == 6, f"6 days were above 30 °C, got {hot_days}"
# test: Finds the hottest day (counting from 1)
assert hottest_day == 6, f"The hottest day was day 6 (34.0 °C), got {hottest_day}. argmax() counts from 0!"
# test: Average temperature
assert average == 29.4, f"average should be 29.4, got {average}"
# test: Temperatures above average
assert isinstance(above_average, _np.ndarray) and above_average.tolist() == [29.8, 31.2, 33.5, 34.0, 32.7, 30.6, 31.9], f"above_average should be [29.8, 31.2, 33.5, 34.0, 32.7, 30.6, 31.9], got {above_average}"
# test: No loops
assert "for " not in source and "while " not in source, "Solve it with array operations, without loops."
---hint
`hot_days = int((temps > 30).sum())`: True counts as 1.
---hint
`temps.argmax()` gives the index of the maximum (starting at 0). Add 1 for the day number.
---hint
`above_average = temps[temps > temps.mean()]`
---solution
import numpy as np

temps = np.array([24.1, 26.3, 29.8, 31.2, 33.5, 34.0, 32.7,
                  28.9, 27.4, 30.6, 31.9, 29.2, 26.0, 25.5])

fahrenheit = temps * 9 / 5 + 32
hot_days = int((temps > 30).sum())
hottest_day = int(temps.argmax()) + 1
average = round(float(temps.mean()), 1)
above_average = temps[temps > temps.mean()]
:::

:::exercise normalise-spectrum | 📉 Spectrum clean-up and FWHM | 2
A photoluminescence spectrum sits on a background offset. Clean it up and measure the peak:

1. `normalised`: subtract the minimum, then divide by the new maximum, so the values run from exactly 0 to 1
2. `peak_nm`: the wavelength at the peak (where `normalised` is 1)
3. `fwhm`: the **full width at half maximum**: the distance in nm between the **first** and **last** wavelengths where `normalised >= 0.5`

The data is generated as a Gaussian peak, so the true FWHM is about 2.355 × σ ≈ 28 nm.
---starter
import numpy as np

wavelength = np.arange(500, 701, 2)                  # 500, 502, ..., 700 nm
sigma = 12
intensity = 350 + 900 * np.exp(-(wavelength - 612) ** 2 / (2 * sigma ** 2))

normalised = intensity
peak_nm = 0
fwhm = 0
---tests
import numpy as _np
# test: Normalised from 0 to 1
assert _np.isclose(normalised.min(), 0) and _np.isclose(normalised.max(), 1), f"normalised should run from 0 to 1, got {normalised.min():.3f} to {normalised.max():.3f}"
assert normalised.shape == wavelength.shape, "normalised should have one value per wavelength."
# test: Finds the peak wavelength
assert peak_nm == 612, f"peak_nm should be 612, got {peak_nm}"
# test: Measures the FWHM
assert fwhm == 28, f"fwhm should be 28 nm (from 598 to 626 nm), got {fwhm}"
# test: FWHM is close to 2.355 σ
assert abs(fwhm - 2.355 * 12) < 2, "fwhm should be close to 2.355 × σ."
---hint
`shifted = intensity - intensity.min()` then `normalised = shifted / shifted.max()`.
---hint
`peak_nm = wavelength[normalised.argmax()]`
---hint
`half = wavelength[normalised >= 0.5]` gives every wavelength at or above half height. `fwhm = half[-1] - half[0]`.
---solution
import numpy as np

wavelength = np.arange(500, 701, 2)                  # 500, 502, ..., 700 nm
sigma = 12
intensity = 350 + 900 * np.exp(-(wavelength - 612) ** 2 / (2 * sigma ** 2))

shifted = intensity - intensity.min()
normalised = shifted / shifted.max()
peak_nm = int(wavelength[normalised.argmax()])
half = wavelength[normalised >= 0.5]
fwhm = int(half[-1] - half[0])
print(peak_nm, fwhm)
:::

:::exercise grade-matrix | 🧑‍🏫 Exam grade matrix | 2
Rows are 5 students, columns are 4 exams. Use NumPy with `axis=`:

- `student_avg`: each student's average (5 values)
- `exam_max`: the top mark in each exam (4 values)
- `best_student`: the **row index** of the student with the highest average
- `curved`: every mark plus 8 bonus points, but **capped at 100** (try `np.minimum` or `np.clip`)
- `fails_per_exam`: how many students scored below 50 in each exam (4 values)
---starter
import numpy as np

marks = np.array([
    [72, 85, 64, 90],
    [45, 52, 38, 61],
    [88, 94, 97, 85],
    [60, 41, 55, 70],
    [95, 78, 99, 93],
])

student_avg = None
exam_max = None
best_student = 0
curved = None
fails_per_exam = None
---tests
import numpy as _np
# test: Average per student
assert student_avg is not None and _np.allclose(student_avg, [77.75, 49.0, 91.0, 56.5, 91.25]), f"student_avg should be [77.75, 49.0, 91.0, 56.5, 91.25], got {student_avg}"
# test: Highest mark per exam
assert exam_max is not None and exam_max.tolist() == [95, 94, 99, 93], f"exam_max should be [95, 94, 99, 93], got {exam_max}"
# test: Best student
assert best_student == 4, f"best_student should be 4 (average 91.25), got {best_student}"
# test: Curved marks are capped at 100
assert curved is not None and curved.max() == 100 and curved[0, 0] == 80 and curved[4, 2] == 100, "curved should be marks + 8, capped at 100."
assert curved.shape == (5, 4), "curved should keep the 5 × 4 shape."
# test: Fails per exam
assert fails_per_exam is not None and fails_per_exam.tolist() == [1, 1, 1, 0], f"fails_per_exam should be [1, 1, 1, 0], got {fails_per_exam}"
---hint
`marks.mean(axis=1)` averages across each row (one value per student). `axis=0` goes down each column (one per exam).
---hint
`np.minimum(marks + 8, 100)` takes the smaller of the two for every element.
---hint
`(marks < 50).sum(axis=0)` counts the True values down each column.
---solution
import numpy as np

marks = np.array([
    [72, 85, 64, 90],
    [45, 52, 38, 61],
    [88, 94, 97, 85],
    [60, 41, 55, 70],
    [95, 78, 99, 93],
])

student_avg = marks.mean(axis=1)
exam_max = marks.max(axis=0)
best_student = int(student_avg.argmax())
curved = np.minimum(marks + 8, 100)
fails_per_exam = (marks < 50).sum(axis=0)
:::

:::exercise monte-carlo-pi | 🎯 Estimating π with darts | 2
Throw random darts at a 1 × 1 square. The fraction that land inside the quarter-circle of radius 1 is π/4. So **π ≈ 4 × (darts inside) / (darts thrown)**.

1. Create `rng = np.random.default_rng(2026)`
2. Generate `n = 200_000` random `x` and `y` coordinates between 0 and 1
3. `inside`: a boolean array, True where x² + y² ≤ 1
4. `pi_estimate`: 4 × the fraction inside

No loops allowed: 200,000 darts in a fraction of a second!
---starter
import numpy as np

n = 200_000

pi_estimate = 0
print(pi_estimate)
---tests
import numpy as _np
# test: inside is a boolean array of n darts
assert isinstance(inside, _np.ndarray) and inside.dtype == bool and inside.size == 200_000, "inside should be a boolean array with 200000 values."
# test: The estimate is close to π
assert abs(pi_estimate - _np.pi) < 0.015, f"pi_estimate should be within 0.015 of π, got {pi_estimate}"
# test: Uses the seeded generator
assert "default_rng(2026)" in source, "Create the generator with np.random.default_rng(2026)."
# test: No loops
assert "for " not in source and "while " not in source, "Use array operations, no loops."
---hint
`x = rng.random(n)` and `y = rng.random(n)` make two arrays of random numbers between 0 and 1.
---hint
`inside = x ** 2 + y ** 2 <= 1`, and `inside.mean()` is the fraction of True values.
---solution
import numpy as np

n = 200_000
rng = np.random.default_rng(2026)
x = rng.random(n)
y = rng.random(n)
inside = x ** 2 + y ** 2 <= 1
pi_estimate = 4 * inside.mean()
print(pi_estimate)
:::

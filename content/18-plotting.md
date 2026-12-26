## A picture is worth a thousand numbers

**matplotlib** is Python's classic plotting library. Its `pyplot` module, imported as `plt`, makes a figure in a few lines. On this site, every figure your code creates appears automatically below the output.

:::note First run
matplotlib downloads the first time you import it (a few seconds).
:::

```python
import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(0, 10, 200)
plt.plot(x, np.sin(x), label="sin(x)")
plt.plot(x, np.sin(x) * np.exp(-x / 4), label="damped", linestyle="--")
plt.xlabel("time (s)")
plt.ylabel("amplitude")
plt.title("Oscillations")
plt.legend()
plt.grid(alpha=0.3)
plt.show()
```

Every good plot has **axis labels (with units)**, a **title** and, when there's more than one line, a **legend**.

## Figures and axes

For anything beyond a quick sketch, use the object-oriented style: `plt.subplots()` gives you a **Figure** (the whole canvas) and one or more **Axes** (the individual plots). You then call methods on the axes:

```python
import numpy as np
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 3.5))
t = np.arange(0, 24)
ax.plot(t, 15 + 6 * np.sin((t - 9) / 24 * 2 * np.pi), marker="o", color="tab:orange")
ax.set_xlabel("hour of day")
ax.set_ylabel("temperature (°C)")
ax.set_title("A summer day")
ax.set_xticks(range(0, 25, 3))
plt.show()
```

## The main plot types

```python
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(0)
fig, axes = plt.subplots(2, 2, figsize=(8, 6))

# scatter: relationships between two variables
x = rng.normal(size=150)
axes[0, 0].scatter(x, 2 * x + rng.normal(size=150), s=12, alpha=0.6)
axes[0, 0].set_title("scatter")

# bar: comparing categories
axes[0, 1].bar(["A", "B", "C", "D"], [23, 45, 12, 31], color="tab:green")
axes[0, 1].set_title("bar")

# histogram: the distribution of one variable
axes[1, 0].hist(rng.normal(170, 8, 1000), bins=25, edgecolor="white")
axes[1, 0].set_title("hist")

# error bars: measurements with uncertainty
conc = np.array([0.5, 1, 2, 4, 8])
axes[1, 1].errorbar(conc, 0.12 * conc, yerr=0.03 + 0.02 * conc, fmt="o-", capsize=4)
axes[1, 1].set_title("errorbar")

fig.suptitle("Four plot types")
fig.tight_layout()
plt.show()
```

## Annotations and log scales

```python
import numpy as np
import matplotlib.pyplot as plt

f = np.logspace(-1, 5, 300)                       # 0.1 Hz to 100 kHz
Z = 100 + 1000 / (1 + (2j * np.pi * f * 1e-3))    # a simple RC circuit
fig, ax = plt.subplots()
ax.semilogx(f, abs(Z))
ax.set_xlabel("frequency (Hz)")
ax.set_ylabel("|Z| (Ω)")
i = np.argmin(abs(abs(Z) - 600))
ax.annotate("half-way", xy=(f[i], abs(Z)[i]), xytext=(f[i] * 20, 800),
            arrowprops=dict(arrowstyle="->"))
ax.set_title("Impedance magnitude of an RC element")
plt.show()
```

## Plotting straight from pandas

DataFrames and Series have a `.plot()` method that uses matplotlib under the hood:

```python
import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "month": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    "Lisbon": [15, 16, 18, 20, 23, 26],
    "Oslo": [-1, 0, 4, 9, 16, 20],
}).set_index("month")
ax = df.plot(marker="o", title="Average high (°C)")
ax.set_ylabel("°C")
plt.show()
```

:::tip Choosing a chart
- change over time → **line**
- compare categories → **bar** (sorted, usually)
- relationship between two numbers → **scatter**
- how values are spread → **histogram**
- measurements with uncertainty → **error bars**
:::

:::book
- *Python for Data Analysis*: Ch. 9, "Plotting and Visualization" (figures and subplots, colours, markers, line styles, ticks, labels, legends, annotations, plotting with pandas)
:::

## Exercises

:::exercise waves | 🌊 Sine and cosine | 1
Plot `sin(x)` **and** `cos(x)` for x from 0 to 2π (use `np.linspace(0, 2 * np.pi, 100)`).

Your plot needs:

- two lines, labelled `"sin(x)"` and `"cos(x)"`
- an x-axis label, a y-axis label and a title (any text you like)
- a legend
---starter
import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(0, 2 * np.pi, 100)
plt.plot(x, np.sin(x))
plt.show()
---tests
import matplotlib.pyplot as _plt
ax = _plt.gca()
# test: Two lines are plotted
assert len(ax.get_lines()) == 2, f"Expected 2 lines, found {len(ax.get_lines())}."
# test: Lines are labelled sin(x) and cos(x)
labels = sorted(l.get_label() for l in ax.get_lines())
assert labels == ["cos(x)", "sin(x)"], f"Label the lines 'sin(x)' and 'cos(x)' using label=...; got {labels}"
# test: The cos line really is cos
cos_line = [l for l in ax.get_lines() if l.get_label() == "cos(x)"][0]
import numpy as _np
assert _np.allclose(cos_line.get_ydata(), _np.cos(cos_line.get_xdata())), "The 'cos(x)' line should plot np.cos(x)."
# test: Axis labels and a title
assert ax.get_xlabel() and ax.get_ylabel(), "Add both axis labels with plt.xlabel and plt.ylabel."
assert ax.get_title(), "Add a title with plt.title."
# test: A legend
assert ax.get_legend() is not None, "Show a legend with plt.legend()."
---hint
Add `label="sin(x)"` inside `plt.plot(...)`, and a second `plt.plot(x, np.cos(x), label="cos(x)")`.
---hint
`plt.xlabel("x (radians)")`, `plt.ylabel("value")`, `plt.title("Waves")`, `plt.legend()`. All of these must come **before** `plt.show()`.
---solution
import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(0, 2 * np.pi, 100)
plt.plot(x, np.sin(x), label="sin(x)")
plt.plot(x, np.cos(x), label="cos(x)")
plt.xlabel("x (radians)")
plt.ylabel("value")
plt.title("Sine and cosine")
plt.legend()
plt.show()
:::

:::exercise language-poll | 📊 The language poll | 1
A class voted for their favourite programming language. Make a **bar chart** that is easy to read:

- bars **sorted from most to fewest** votes
- y-axis label `"votes"`
- a title

Use `fig, ax = plt.subplots()` and `ax.bar(...)`.
---starter
import matplotlib.pyplot as plt

votes = {"JavaScript": 14, "Python": 23, "C++": 6, "Rust": 9, "Java": 11}

fig, ax = plt.subplots()
ax.bar(list(votes.keys()), list(votes.values()))
plt.show()
---tests
import matplotlib.pyplot as _plt
ax = _plt.gcf().axes[0]
bars = ax.patches
# test: Five bars
assert len(bars) == 5, f"Expected 5 bars, found {len(bars)}."
# test: Bars sorted from most to fewest votes
heights = [b.get_height() for b in sorted(bars, key=lambda b: b.get_x())]
assert heights == [23, 14, 11, 9, 6], f"From left to right the bars should be 23, 14, 11, 9, 6; got {heights}"
# test: Bars are labelled with the languages in order
names = [t.get_text() for t in ax.get_xticklabels()]
assert names == ["Python", "JavaScript", "Java", "Rust", "C++"], f"The x labels should be Python, JavaScript, Java, Rust, C++; got {names}"
# test: Labelled axes and title
assert ax.get_ylabel() == "votes", f"The y label should be 'votes', got {ax.get_ylabel()!r}"
assert ax.get_title(), "Give the chart a title with ax.set_title(...)."
---hint
Sort the items by their value: `ranked = sorted(votes.items(), key=lambda kv: kv[1], reverse=True)`.
---hint
Then split into names and counts: `names = [k for k, v in ranked]` and `counts = [v for k, v in ranked]`.
---hint
`ax.set_ylabel("votes")` and `ax.set_title("Favourite languages")`.
---solution
import matplotlib.pyplot as plt

votes = {"JavaScript": 14, "Python": 23, "C++": 6, "Rust": 9, "Java": 11}
ranked = sorted(votes.items(), key=lambda kv: kv[1], reverse=True)
names = [k for k, v in ranked]
counts = [v for k, v in ranked]

fig, ax = plt.subplots()
ax.bar(names, counts, color="tab:blue")
ax.set_ylabel("votes")
ax.set_title("Favourite programming language")
plt.show()
:::

:::exercise mark-the-peak | 🔦 Mark the peak | 2
Plot this emission spectrum and point out its peak:

1. Plot `intensity` against `wavelength` as a line
2. Mark the peak with a **single red dot**: `ax.plot(x, y, "ro")` or `ax.scatter(...)`
3. Add a text label containing the peak wavelength, e.g. `"peak 612 nm"`, using `ax.annotate(...)` or `ax.text(...)`
4. Label the axes `"wavelength (nm)"` and `"intensity (a.u.)"`

Find the peak from the data (don't type in 612!).
---starter
import numpy as np
import matplotlib.pyplot as plt

wavelength = np.linspace(550, 680, 131)
intensity = 40 + 900 * np.exp(-(wavelength - 612) ** 2 / (2 * 9 ** 2))

fig, ax = plt.subplots()
ax.plot(wavelength, intensity)
plt.show()
---tests
import matplotlib.pyplot as _plt, numpy as _np
ax = _plt.gcf().axes[0]
lines = ax.get_lines()
# test: The spectrum is plotted
assert any(len(l.get_xdata()) == 131 for l in lines), "Plot the full spectrum (131 points) as a line."
# test: A single marker sits on the peak
pts = [(l.get_xdata()[0], l.get_ydata()[0]) for l in lines if len(l.get_xdata()) == 1]
pts += [tuple(p) for c in ax.collections for p in c.get_offsets()]
assert len(pts) == 1, f"Mark the peak with exactly one point; found {len(pts)}."
px, py = pts[0]
assert abs(px - 612) < 0.6 and abs(py - 940) < 1, f"The marker should be at the peak (612 nm, 940); it is at ({px:.1f}, {py:.1f})."
# test: The marker is red
red = [l.get_color() for l in lines if len(l.get_xdata()) == 1] + [tuple(c.get_facecolor()[0][:3]) for c in ax.collections]
import matplotlib.colors as _mc
assert _mc.to_rgb(red[0]) == (1.0, 0.0, 0.0), f"Make the marker red ('r' or 'red'); got {red[0]}"
# test: A text label mentions 612
texts = [t.get_text() for t in ax.texts]
assert any("612" in t for t in texts), f"Add a text label containing the peak wavelength (612); found {texts}"
# test: The peak is found from the data
assert "612" not in source.split("intensity =")[1].split("\n", 1)[1], "Find the peak with argmax() instead of typing 612."
# test: Axis labels
assert ax.get_xlabel() == "wavelength (nm)" and ax.get_ylabel() == "intensity (a.u.)", "Label the axes 'wavelength (nm)' and 'intensity (a.u.)'."
---hint
`i = intensity.argmax()` gives the index of the peak, so the peak is at `(wavelength[i], intensity[i])`.
---hint
`ax.plot(wavelength[i], intensity[i], "ro")` draws one red circle.
---hint
`ax.annotate(f"peak {wavelength[i]:.0f} nm", xy=(wavelength[i], intensity[i]), xytext=(wavelength[i] + 15, intensity[i] - 50))`
---solution
import numpy as np
import matplotlib.pyplot as plt

wavelength = np.linspace(550, 680, 131)
intensity = 40 + 900 * np.exp(-(wavelength - 612) ** 2 / (2 * 9 ** 2))

i = intensity.argmax()
fig, ax = plt.subplots()
ax.plot(wavelength, intensity)
ax.plot(wavelength[i], intensity[i], "ro")
ax.annotate(f"peak {wavelength[i]:.0f} nm", xy=(wavelength[i], intensity[i]),
            xytext=(wavelength[i] + 15, intensity[i] - 50),
            arrowprops=dict(arrowstyle="->"))
ax.set_xlabel("wavelength (nm)")
ax.set_ylabel("intensity (a.u.)")
ax.set_title("PL spectrum")
plt.show()
:::

:::exercise dashboard | 🖥️ Two-panel dashboard | 3
Build a figure with **two plots side by side** (`fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))`):

- **left**: a histogram of `heights` with exactly **20 bins**, titled `"Height distribution"`
- **right**: a scatter plot of `study_hours` (x) against `exam_score` (y), titled `"Study vs score"`
- a figure title with `fig.suptitle(...)` that contains the word `"Dashboard"`
- x-axis labels on both plots
---starter
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(1)
heights = rng.normal(170, 9, 500)
study_hours = rng.uniform(0, 10, 200)
exam_score = np.clip(40 + 5 * study_hours + rng.normal(0, 8, 200), 0, 100)

fig, ax = plt.subplots()
plt.show()
---tests
import matplotlib.pyplot as _plt
fig = _plt.gcf()
# test: Two side-by-side plots
assert len(fig.axes) == 2, f"The figure should contain 2 axes, found {len(fig.axes)}."
ax1, ax2 = sorted(fig.axes, key=lambda a: a.get_position().x0)
# test: Left: histogram with 20 bins
assert len(ax1.patches) == 20, f"The left histogram should have 20 bars, found {len(ax1.patches)}."
assert sum(p.get_height() for p in ax1.patches) == 500, "The histogram should count all 500 heights."
assert ax1.get_title() == "Height distribution", f"Left title should be 'Height distribution', got {ax1.get_title()!r}"
# test: Right: scatter of 200 points
assert len(ax2.collections) == 1 and len(ax2.collections[0].get_offsets()) == 200, "The right plot should be one scatter with 200 points."
assert ax2.get_title() == "Study vs score", f"Right title should be 'Study vs score', got {ax2.get_title()!r}"
# test: Figure title and x labels
assert fig._suptitle is not None and "Dashboard" in fig._suptitle.get_text(), "Add fig.suptitle(...) containing 'Dashboard'."
assert ax1.get_xlabel() and ax2.get_xlabel(), "Both plots need x-axis labels."
---hint
`fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))` gives you two axes in one row.
---hint
`ax1.hist(heights, bins=20)` and `ax2.scatter(study_hours, exam_score)`.
---hint
Finish with `fig.suptitle("Class Dashboard")` and `fig.tight_layout()` before `plt.show()`.
---solution
import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(1)
heights = rng.normal(170, 9, 500)
study_hours = rng.uniform(0, 10, 200)
exam_score = np.clip(40 + 5 * study_hours + rng.normal(0, 8, 200), 0, 100)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
ax1.hist(heights, bins=20, edgecolor="white")
ax1.set_title("Height distribution")
ax1.set_xlabel("height (cm)")
ax1.set_ylabel("students")
ax2.scatter(study_hours, exam_score, s=14, alpha=0.7)
ax2.set_title("Study vs score")
ax2.set_xlabel("study hours")
ax2.set_ylabel("exam score")
fig.suptitle("Class Dashboard")
fig.tight_layout()
plt.show()
:::

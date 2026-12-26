## What is machine learning?

In normal programming **you** write the rules: *"if the email contains 'WIN A PRIZE', mark it as spam"*. In **machine learning** you give the computer lots of **examples** and it *learns* the rules itself. For a spam filter, the examples are thousands of emails already labelled spam or not spam.

The vocabulary:

| Term | Meaning | Example |
|---|---|---|
| **features** (`X`) | the inputs the model looks at | a house's size, rooms, age |
| **target** (`y`) | what we want to predict | the house's price |
| **training** | finding the model's parameters from examples | `model.fit(X, y)` |
| **prediction** | applying the trained model to new inputs | `model.predict(X_new)` |

The two big families of **supervised** learning (learning from labelled examples):

- **regression** predicts a **number**: a price, a temperature, a band gap
- **classification** predicts a **category**: spam/not spam, cat/dog/bird (next chapter)

There's also **unsupervised** learning, which finds structure in data *without* labels, like grouping customers into clusters.

:::note First run
This chapter uses **scikit-learn** (`sklearn`), the standard library for classic machine learning. It's a bigger download (with SciPy), so the first run can take 10–20 seconds.
:::

## The scikit-learn recipe

Every scikit-learn model works the same way:

1. **import** a model class and create it: `model = LinearRegression()`
2. **fit** it to training data: `model.fit(X_train, y_train)`
3. **predict**: `model.predict(X_new)`

`X` must be **2-D**: one row per example, one column per feature. `y` is 1-D.

```python
import numpy as np
from sklearn.linear_model import LinearRegression

# size of flat (m²) → monthly rent (€)
size = np.array([30, 45, 50, 62, 70, 85, 95, 110])
rent = np.array([520, 700, 760, 900, 980, 1150, 1260, 1430])

X = size.reshape(-1, 1)            # make it 2-D: 8 rows × 1 column
model = LinearRegression()
model.fit(X, rent)

print(f"rent ≈ {model.intercept_:.0f} + {model.coef_[0]:.2f} × size")
print("Predicted rent for 75 m²:", model.predict([[75]]).round())
```

Linear regression finds the straight line that best fits the points, the one with the smallest squared errors. `coef_` is the slope and `intercept_` is where the line crosses zero.

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression

size = np.array([30, 45, 50, 62, 70, 85, 95, 110])
rent = np.array([520, 700, 760, 900, 980, 1150, 1260, 1430])
model = LinearRegression().fit(size.reshape(-1, 1), rent)

grid = np.linspace(20, 120, 50).reshape(-1, 1)
plt.scatter(size, rent, label="flats we know")
plt.plot(grid, model.predict(grid), color="tab:red", label="learned line")
plt.xlabel("size (m²)"); plt.ylabel("rent (€/month)"); plt.legend()
plt.title("Linear regression")
plt.show()
```

## Never grade a model on its homework

A model can simply *memorise* its training data. To know how well it will do on **new** data, hold some data back: the **test set**. Train on one part, evaluate on the other.

```python
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

rng = np.random.default_rng(0)
hours = rng.uniform(0, 10, 120)                         # hours of study
score = 35 + 5.5 * hours + rng.normal(0, 6, 120)        # exam score with noise
X = hours.reshape(-1, 1)

X_train, X_test, y_train, y_test = train_test_split(X, score, test_size=0.25, random_state=42)
print("train:", X_train.shape, " test:", X_test.shape)

model = LinearRegression().fit(X_train, y_train)
pred = model.predict(X_test)
print("MAE :", round(mean_absolute_error(y_test, pred), 2))     # average miss
print("RMSE:", round(root_mean_squared_error(y_test, pred), 2)) # punishes big misses more
print("R²  :", round(r2_score(y_test, pred), 3))                # 1.0 = perfect, 0 = no better than the mean
```

:::tip Reading the metrics
- **MAE** (mean absolute error): "on average we're off by this much", in the target's units
- **RMSE** (root mean squared error): like MAE, but big mistakes count extra
- **R²**: the fraction of the variation the model explains. 1 is perfect; 0 means you'd do just as well always guessing the average
:::

## Several features

Nothing changes except `X` gets more columns:

```python
import numpy as np
from sklearn.linear_model import LinearRegression

#            size m², rooms, age (years)
X = np.array([[50, 2, 30], [80, 3, 5], [65, 3, 20], [120, 5, 10],
              [40, 1, 50], [95, 4, 15], [70, 2, 2], [55, 2, 40]])
price = np.array([180, 340, 250, 480, 120, 380, 320, 170])   # k€

model = LinearRegression().fit(X, price)
for name, c in zip(["size", "rooms", "age"], model.coef_):
    print(f"{name:>5}: {c:+.1f} k€ per unit")
print("A 75 m², 3-room, 8-year-old flat:", model.predict([[75, 3, 8]]).round(1), "k€")
```

## Underfitting and overfitting

A straight line can't follow a curve: it **underfits**. A wildly wiggly curve can pass through every training point yet fail on new data: it **overfits**. Polynomial features let a linear model bend, and the degree controls how flexible it is:

```python
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import root_mean_squared_error

rng = np.random.default_rng(3)
x = np.sort(rng.uniform(0, 6, 40))
y = np.sin(x) + rng.normal(0, 0.2, 40)
X_tr, X_te, y_tr, y_te = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)

for degree in [1, 3, 15]:
    model = make_pipeline(PolynomialFeatures(degree), LinearRegression()).fit(X_tr, y_tr)
    tr = root_mean_squared_error(y_tr, model.predict(X_tr))
    te = root_mean_squared_error(y_te, model.predict(X_te))
    print(f"degree {degree:2}: train RMSE {tr:.3f}   test RMSE {te:.3f}")
```

Degree 1 is bad on both sets (underfitting). Degree 15 is great on training data but worse on the test set (overfitting). Degree 3 is the sweet spot.

:::book
- *Hands-On Machine Learning*: Ch. 1, "The Machine Learning Landscape" (types of ML, overfitting and underfitting, testing and validating), Ch. 2, "End-to-End Machine Learning Project", and Ch. 4, "Training Models" (linear and polynomial regression, learning curves)
- *Python for Data Analysis*: Ch. 12, "Introduction to Modeling Libraries in Python"
:::

## Exercises

:::exercise ice-cream | 🍦 The ice cream forecaster | 1
An ice cream van recorded the day's temperature and how many ice creams it sold. Train a `LinearRegression` model and use it:

- `model`: the fitted model (temperature → sales)
- `slope`: extra ice creams sold per extra °C, rounded to 1 decimal
- `pred_30`: the predicted sales on a 30 °C day, rounded to the nearest whole number (an `int`)
---starter
import numpy as np
from sklearn.linear_model import LinearRegression

temp_c = np.array([14, 16, 19, 21, 22, 24, 26, 27, 29, 31, 33])
sales = np.array([41, 55, 78, 95, 101, 123, 140, 148, 167, 181, 204])

model = None
slope = 0
pred_30 = 0
---tests
import numpy as _np
from sklearn.linear_model import LinearRegression as _LR
ref = _LR().fit(temp_c.reshape(-1, 1), sales)
# test: The model is fitted
assert model is not None and hasattr(model, "coef_"), "Create LinearRegression() and call .fit(X, sales)."
# test: Slope per °C
assert slope == round(float(ref.coef_[0]), 1), f"slope should be {round(float(ref.coef_[0]), 1)}, got {slope}"
# test: Prediction for 30 °C
want = int(round(float(ref.predict([[30]])[0])))
assert pred_30 == want and isinstance(pred_30, int), f"pred_30 should be the int {want}, got {pred_30!r}"
---hint
`X = temp_c.reshape(-1, 1)` turns the 1-D temperatures into the 2-D shape scikit-learn wants.
---hint
`model = LinearRegression().fit(X, sales)`, then `slope = round(model.coef_[0], 1)`.
---hint
`model.predict([[30]])` returns an array with one value. Take `[0]`, then `int(round(...))`.
---solution
import numpy as np
from sklearn.linear_model import LinearRegression

temp_c = np.array([14, 16, 19, 21, 22, 24, 26, 27, 29, 31, 33])
sales = np.array([41, 55, 78, 95, 101, 123, 140, 148, 167, 181, 204])

X = temp_c.reshape(-1, 1)
model = LinearRegression().fit(X, sales)
slope = round(float(model.coef_[0]), 1)
pred_30 = int(round(float(model.predict([[30]])[0])))
print(f"+{slope} ice creams per °C; on a 30 °C day expect about {pred_30}")
:::

:::exercise honest-eval | 🏠 House prices, honestly evaluated | 2
Predict house prices from **two** features: size and distance to the city centre.

1. Split the data with `train_test_split(X, price, test_size=0.25, random_state=42)`
2. Fit a `LinearRegression` on the **training** part only
3. On the **test** part compute `test_rmse` (rounded to 1 decimal) and `test_r2` (rounded to 3 decimals)
4. `coef_size`: the learned price change per extra m², rounded to 2 decimals
---starter
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import root_mean_squared_error, r2_score

rng = np.random.default_rng(7)
size = rng.uniform(40, 160, 200)                  # m²
distance = rng.uniform(0.5, 25, 200)              # km to centre
price = 30 + 2.6 * size - 4.1 * distance + rng.normal(0, 25, 200)   # k€
X = np.column_stack([size, distance])

test_rmse = 0
test_r2 = 0
coef_size = 0
---tests
from sklearn.linear_model import LinearRegression as _LR
from sklearn.model_selection import train_test_split as _tts
from sklearn.metrics import root_mean_squared_error as _rmse, r2_score as _r2
a, b, c, d = _tts(X, price, test_size=0.25, random_state=42)
ref = _LR().fit(a, c)
p = ref.predict(b)
# test: Test-set RMSE
assert test_rmse == round(float(_rmse(d, p)), 1), f"test_rmse should be {round(float(_rmse(d, p)), 1)}, got {test_rmse}. Fit on the TRAINING data and score on the TEST data."
# test: Test-set R²
assert test_r2 == round(float(_r2(d, p)), 3), f"test_r2 should be {round(float(_r2(d, p)), 3)}, got {test_r2}"
# test: Learned size coefficient
assert coef_size == round(float(ref.coef_[0]), 2), f"coef_size should be {round(float(ref.coef_[0]), 2)}, got {coef_size}"
# test: Close to the true value 2.6
assert abs(coef_size - 2.6) < 0.2, "The size coefficient should be close to the true 2.6."
---hint
`X_train, X_test, y_train, y_test = train_test_split(X, price, test_size=0.25, random_state=42)`: note the order of the four results.
---hint
`model = LinearRegression().fit(X_train, y_train)` and `pred = model.predict(X_test)`.
---hint
`round(root_mean_squared_error(y_test, pred), 1)`, `round(r2_score(y_test, pred), 3)` and `round(model.coef_[0], 2)`.
---solution
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import root_mean_squared_error, r2_score

rng = np.random.default_rng(7)
size = rng.uniform(40, 160, 200)                  # m²
distance = rng.uniform(0.5, 25, 200)              # km to centre
price = 30 + 2.6 * size - 4.1 * distance + rng.normal(0, 25, 200)   # k€
X = np.column_stack([size, distance])

X_train, X_test, y_train, y_test = train_test_split(X, price, test_size=0.25, random_state=42)
model = LinearRegression().fit(X_train, y_train)
pred = model.predict(X_test)
test_rmse = round(float(root_mean_squared_error(y_test, pred)), 1)
test_r2 = round(float(r2_score(y_test, pred)), 3)
coef_size = round(float(model.coef_[0]), 2)
print(test_rmse, test_r2, coef_size)
:::

:::exercise calibration | 🧫 Beer–Lambert calibration curve | 2
In UV-Vis spectroscopy, absorbance is proportional to concentration (the Beer–Lambert law: A = ε·l·c). A lab measured standards of known concentration, then an **unknown** sample.

1. Fit `model`, a linear regression of **absorbance** (y) against **concentration** (X)
2. `r2`: the R² of the fit on the standards, rounded to 4 decimals. It should be above 0.99 for a good calibration
3. `unknown_conc`: the concentration of the unknown sample with absorbance **0.47**, rounded to 3 decimals. You need to **invert** the line: c = (A − intercept) / slope
---starter
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score

conc_mM = np.array([0.0, 0.1, 0.2, 0.4, 0.6, 0.8, 1.0])
absorbance = np.array([0.003, 0.081, 0.162, 0.318, 0.474, 0.640, 0.795])
unknown_A = 0.47

model = None
r2 = 0
unknown_conc = 0
---tests
from sklearn.linear_model import LinearRegression as _LR
ref = _LR().fit(conc_mM.reshape(-1, 1), absorbance)
# test: The calibration line is fitted
assert model is not None and abs(float(model.coef_[0]) - float(ref.coef_[0])) < 1e-9, "Fit LinearRegression with concentration as X (2-D) and absorbance as y."
# test: R² of the calibration
from sklearn.metrics import r2_score as _r2
want = round(float(_r2(absorbance, ref.predict(conc_mM.reshape(-1, 1)))), 4)
assert r2 == want and r2 > 0.99, f"r2 should be {want}, got {r2}"
# test: Concentration of the unknown
want = round((unknown_A - float(ref.intercept_)) / float(ref.coef_[0]), 3)
assert unknown_conc == want, f"unknown_conc should be {want} mM, got {unknown_conc}"
---hint
`model = LinearRegression().fit(conc_mM.reshape(-1, 1), absorbance)`
---hint
`r2_score(absorbance, model.predict(conc_mM.reshape(-1, 1)))`
---hint
`slope = model.coef_[0]` and `intercept = model.intercept_`, then `(unknown_A - intercept) / slope`.
---solution
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score

conc_mM = np.array([0.0, 0.1, 0.2, 0.4, 0.6, 0.8, 1.0])
absorbance = np.array([0.003, 0.081, 0.162, 0.318, 0.474, 0.640, 0.795])
unknown_A = 0.47

X = conc_mM.reshape(-1, 1)
model = LinearRegression().fit(X, absorbance)
r2 = round(float(r2_score(absorbance, model.predict(X))), 4)
slope, intercept = float(model.coef_[0]), float(model.intercept_)
unknown_conc = round((unknown_A - intercept) / slope, 3)
print(f"slope {slope:.4f} per mM, R² = {r2}, unknown = {unknown_conc} mM")
:::

:::exercise overfit-detective | 🕵️ The overfitting detective | 3
Which polynomial degree fits this noisy data best? For every degree from **1 to 12**:

1. build `make_pipeline(PolynomialFeatures(degree), LinearRegression())`
2. fit it on the **training** split
3. record the RMSE on the training set in `train_rmse` and on the test set in `test_rmse` (two lists of 12 floats, in order of degree)

Then set `best_degree` to the degree with the **lowest test RMSE**. Watch how the training error keeps falling while the test error eventually rises: that's overfitting.
---starter
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import root_mean_squared_error

rng = np.random.default_rng(11)
x = np.sort(rng.uniform(-3, 3, 60))
y = 0.5 * x ** 3 - x ** 2 - 2 * x + rng.normal(0, 2, 60)
X_train, X_test, y_train, y_test = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=5)

train_rmse = []
test_rmse = []
best_degree = 0
---tests
import numpy as _np
from sklearn.pipeline import make_pipeline as _mp
from sklearn.preprocessing import PolynomialFeatures as _PF
from sklearn.linear_model import LinearRegression as _LR
from sklearn.metrics import root_mean_squared_error as _rmse
tr, te = [], []
for d in range(1, 13):
    m = _mp(_PF(d), _LR()).fit(X_train, y_train)
    tr.append(float(_rmse(y_train, m.predict(X_train))))
    te.append(float(_rmse(y_test, m.predict(X_test))))
# test: 12 training errors, one per degree
assert len(train_rmse) == 12 and _np.allclose(train_rmse, tr, rtol=1e-6), f"train_rmse should have 12 values matching degrees 1..12; got {_np.round(train_rmse, 3).tolist()}"
# test: 12 test errors, one per degree
assert len(test_rmse) == 12 and _np.allclose(test_rmse, te, rtol=1e-6), f"test_rmse should have 12 values; got {_np.round(test_rmse, 3).tolist()}"
# test: Training error never goes up
assert all(b <= a + 1e-9 for a, b in zip(train_rmse, train_rmse[1:])), "Training error should never increase with a more flexible model. Fit on the TRAINING data."
# test: Picks the best degree
want = int(_np.argmin(te)) + 1
assert best_degree == want, f"best_degree should be {want}, got {best_degree}"
---hint
Loop `for degree in range(1, 13):` and inside create and `.fit(X_train, y_train)` a new pipeline.
---hint
`train_rmse.append(root_mean_squared_error(y_train, model.predict(X_train)))`, and the same with the test data.
---hint
`best_degree = int(np.argmin(test_rmse)) + 1`: argmin counts from 0 but degrees start at 1.
---solution
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import root_mean_squared_error

rng = np.random.default_rng(11)
x = np.sort(rng.uniform(-3, 3, 60))
y = 0.5 * x ** 3 - x ** 2 - 2 * x + rng.normal(0, 2, 60)
X_train, X_test, y_train, y_test = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=5)

train_rmse = []
test_rmse = []
for degree in range(1, 13):
    model = make_pipeline(PolynomialFeatures(degree), LinearRegression()).fit(X_train, y_train)
    train_rmse.append(float(root_mean_squared_error(y_train, model.predict(X_train))))
    test_rmse.append(float(root_mean_squared_error(y_test, model.predict(X_test))))
best_degree = int(np.argmin(test_rmse)) + 1

for d, (a, b) in enumerate(zip(train_rmse, test_rmse), start=1):
    print(f"degree {d:2}: train {a:.2f}  test {b:.2f}")
print("best degree:", best_degree)
:::

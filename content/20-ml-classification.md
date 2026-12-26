## Predicting categories

**Classification** answers *"which kind is it?"* Is this email spam? Which digit is in this picture? Which species is this flower? The answer is a **class label** rather than a number.

We'll use a famous dataset: 150 iris flowers from three species, with four measurements each (sepal and petal length and width). It ships with scikit-learn:

```python
from sklearn.datasets import load_iris
import pandas as pd

iris = load_iris(as_frame=True)
df = iris.frame
df["species"] = df["target"].map(dict(enumerate(iris.target_names)))
print(df.sample(6, random_state=1))
print(df["species"].value_counts())
print(df.groupby("species")[["petal length (cm)", "petal width (cm)"]].mean().round(2))
```

Petal size alone almost separates the species. Let's see it:

```python
from sklearn.datasets import load_iris
import matplotlib.pyplot as plt

iris = load_iris()
X, y = iris.data, iris.target
fig, ax = plt.subplots()
for k, name in enumerate(iris.target_names):
    ax.scatter(X[y == k, 2], X[y == k, 3], label=name, s=18)
ax.set_xlabel("petal length (cm)"); ax.set_ylabel("petal width (cm)")
ax.legend(); ax.set_title("Iris species")
plt.show()
```

## k-nearest neighbours: ask the neighbours

The simplest classifier there is: to classify a new flower, find the **k** most similar flowers in the training data and take a **majority vote**.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

knn = KNeighborsClassifier(n_neighbors=5)
knn.fit(X_train, y_train)
pred = knn.predict(X_test)
print("accuracy:", round(accuracy_score(y_test, pred), 3))
print("first 10 predictions:", pred[:10])
print("first 10 true labels:", y_test[:10])
```

`stratify=y` keeps the same proportion of each species in the training and test sets, which is a good habit for classification.

## Beyond accuracy: the confusion matrix

Accuracy is one number. A **confusion matrix** shows *which* classes get mixed up: rows are the true classes, columns the predicted ones, and the diagonal holds the correct predictions:

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import confusion_matrix, classification_report

iris = load_iris()
X_train, X_test, y_train, y_test = train_test_split(iris.data, iris.target, test_size=0.3, random_state=0, stratify=iris.target)
pred = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train).predict(X_test)
print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred, target_names=iris.target_names))
```

:::tip Precision and recall
For a spam filter, **precision** = "of the emails I flagged, how many really were spam?" and **recall** = "of all the spam, how much did I catch?" You often have to trade one against the other: catching more spam also flags more good emails.
:::

## Scaling features

k-NN measures distances, so a feature measured in thousands drowns out one measured in decimals. **Standardising** each feature (mean 0, std 1) fixes that. A **pipeline** chains the scaler and the model so they're always used together, and the scaler only learns from the training data:

```python
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

X, y = load_wine(return_X_y=True)          # 13 chemical measurements of 178 wines
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

raw = KNeighborsClassifier().fit(X_tr, y_tr)
scaled = make_pipeline(StandardScaler(), KNeighborsClassifier()).fit(X_tr, y_tr)
print("without scaling:", round(raw.score(X_te, y_te), 3))
print("with scaling:   ", round(scaled.score(X_te, y_te), 3))
```

## Decision trees: a flowchart learned from data

A decision tree asks a series of yes/no questions about the features. Trees are easy to interpret, and `max_depth` controls how many questions they may ask:

```python
from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier, export_text

iris = load_iris()
tree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(iris.data, iris.target)
print(export_text(tree, feature_names=list(iris.feature_names)))
for name, imp in zip(iris.feature_names, tree.feature_importances_):
    print(f"{name:20} importance {imp:.2f}")
```

## Cross-validation: a fairer test

One train/test split can be lucky or unlucky. **k-fold cross-validation** splits the data into k parts, trains k times (each time testing on a different part) and averages the scores:

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

X, y = load_iris(return_X_y=True)
scores = cross_val_score(DecisionTreeClassifier(random_state=0), X, y, cv=5)
print(scores.round(3), "→ mean", scores.mean().round(3))
```

:::book
- *Hands-On Machine Learning*: Ch. 3, "Classification" (performance measures, confusion matrix, precision and recall, cross-validation), Ch. 6, "Decision Trees", and Ch. 2 (feature scaling and pipelines)
:::

## Exercises

:::exercise iris-knn | 🌸 Iris flower identifier | 2
Train a flower identifier:

1. Split the iris data with `train_test_split(X, y, test_size=0.3, random_state=1, stratify=y)`
2. Fit `KNeighborsClassifier(n_neighbors=5)` on the training set
3. `accuracy`: the accuracy on the test set, rounded to 3 decimals
4. `mystery_species`: the species **name** (a string like `"setosa"`) the model predicts for a flower measuring `[5.9, 3.0, 5.1, 1.8]`. Use `iris.target_names`
---starter
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

iris = load_iris()
X, y = iris.data, iris.target

accuracy = 0
mystery_species = ""
---tests
from sklearn.model_selection import train_test_split as _tts
from sklearn.neighbors import KNeighborsClassifier as _K
a, b, c, d = _tts(X, y, test_size=0.3, random_state=1, stratify=y)
ref = _K(n_neighbors=5).fit(a, c)
# test: Test accuracy
want = round(float(ref.score(b, d)), 3)
assert accuracy == want, f"accuracy should be {want}, got {accuracy}. Split with random_state=1 and stratify=y."
# test: Accuracy is high
assert accuracy >= 0.9, "k-NN should get at least 90% right on iris."
# test: Names the mystery flower
assert mystery_species == "virginica", f"The flower [5.9, 3.0, 5.1, 1.8] should be predicted 'virginica', got {mystery_species!r}"
assert isinstance(mystery_species, str), "mystery_species should be a plain string."
---hint
`X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=1, stratify=y)`
---hint
`knn = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)` and `round(accuracy_score(y_test, knn.predict(X_test)), 3)`.
---hint
`label = knn.predict([[5.9, 3.0, 5.1, 1.8]])[0]` is a number (0, 1 or 2); `str(iris.target_names[label])` turns it into the name.
---solution
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

iris = load_iris()
X, y = iris.data, iris.target

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=1, stratify=y)
knn = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)
accuracy = round(float(accuracy_score(y_test, knn.predict(X_test))), 3)
label = knn.predict([[5.9, 3.0, 5.1, 1.8]])[0]
mystery_species = str(iris.target_names[label])
print(accuracy, mystery_species)
:::

:::exercise best-k | 🍷 Tuning k for the wine taster | 2
How many neighbours should k-NN use? Find out with **5-fold cross-validation** on the wine dataset:

1. For every `k` from **1 to 25**, build `make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k))`
2. Score it with `cross_val_score(model, X, y, cv=5)` and store the **mean** in the dict `cv_scores` (k → mean accuracy)
3. `best_k`: the k with the highest mean score (if there's a tie, the **smallest** such k)
4. `best_score`: that score, rounded to 3 decimals
---starter
from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

X, y = load_wine(return_X_y=True)

cv_scores = {}
best_k = 0
best_score = 0
---tests
from sklearn.model_selection import cross_val_score as _cv
from sklearn.neighbors import KNeighborsClassifier as _K
from sklearn.preprocessing import StandardScaler as _S
from sklearn.pipeline import make_pipeline as _mp
ref = {k: float(_cv(_mp(_S(), _K(n_neighbors=k)), X, y, cv=5).mean()) for k in range(1, 26)}
# test: Scores for k = 1 to 25
assert sorted(cv_scores) == list(range(1, 26)), f"cv_scores should have keys 1..25, got {sorted(cv_scores)[:5]}..."
assert all(abs(cv_scores[k] - ref[k]) < 1e-9 for k in ref), "Some cross-validation scores are off. Use the scaled pipeline and cv=5, and store the MEAN."
# test: Finds the best k
want = max(ref, key=lambda k: (ref[k], -k))
assert best_k == want, f"best_k should be {want}, got {best_k}"
# test: Best score
assert best_score == round(ref[want], 3), f"best_score should be {round(ref[want], 3)}, got {best_score}"
---hint
`for k in range(1, 26):` then `scores = cross_val_score(model, X, y, cv=5)` and `cv_scores[k] = scores.mean()`.
---hint
`max(cv_scores, key=cv_scores.get)` returns the first k with the highest score (dicts keep insertion order, so ties go to the smallest k).
---solution
from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

X, y = load_wine(return_X_y=True)

cv_scores = {}
for k in range(1, 26):
    model = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k))
    cv_scores[k] = float(cross_val_score(model, X, y, cv=5).mean())
best_k = max(cv_scores, key=cv_scores.get)
best_score = round(cv_scores[best_k], 3)
print("best k:", best_k, "score:", best_score)
:::

:::exercise spam-filter | 📧 Build a spam filter | 3
The very first mainstream use of machine learning was the spam filter. Build one!

Text must be turned into numbers first. `CountVectorizer` counts how often each word appears in each message. `MultinomialNB` (naive Bayes) then learns which words are typical of spam.

1. Build `spam_filter = make_pipeline(CountVectorizer(), MultinomialNB())` and fit it on `messages` and `labels`
2. `predictions`: a **list** of the predicted labels for `new_messages`
3. `spam_words`: the **5 words** with the highest spam-vs-ham score, best first. Use `nb.feature_log_prob_[1] - nb.feature_log_prob_[0]` (class 1 is `"spam"` because the classes are sorted: `["ham", "spam"]`) together with `vectorizer.get_feature_names_out()`
---starter
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
import numpy as np

messages = [
    "WIN a FREE prize now", "Free entry to win cash", "Claim your free prize money now",
    "Urgent: you won a cash prize", "Cheap loans, click now to claim", "Win free tickets, click here",
    "Exclusive offer: free cash bonus", "You have been selected to win money",
    "Are we still on for lunch tomorrow?", "Can you send me the lab report", "Meeting moved to 3pm",
    "Happy birthday! See you tonight", "Did you finish the homework", "Let's grab coffee after class",
    "The experiment results look good", "Call me when you get home",
]
labels = ["spam"] * 8 + ["ham"] * 8
new_messages = ["Free cash prize, click now!", "See you at lunch", "Claim your money", "Report for the meeting"]

spam_filter = None
predictions = []
spam_words = []
---tests
# test: The filter is trained
assert spam_filter is not None and hasattr(spam_filter, "predict"), "Build and fit the pipeline."
assert list(spam_filter.predict(messages)) == labels, "The filter should classify its own training messages correctly."
# test: Predicts the new messages
assert predictions == ["spam", "ham", "spam", "ham"], f"predictions should be ['spam', 'ham', 'spam', 'ham'], got {predictions}"
assert isinstance(predictions, list), "Turn the predictions into a list with list(...)."
# test: Finds the spammiest words
vec, nb = spam_filter.steps[0][1], spam_filter.steps[1][1]
score = nb.feature_log_prob_[1] - nb.feature_log_prob_[0]
want = [str(w) for w in vec.get_feature_names_out()[np.argsort(-score, kind="stable")[:5]]]
assert [str(w) for w in spam_words] == want, f"spam_words should be {want}, got {spam_words}"
---hint
`spam_filter = make_pipeline(CountVectorizer(), MultinomialNB()).fit(messages, labels)`
---hint
`predictions = list(spam_filter.predict(new_messages))`
---hint
Get the two steps with `vec, nb = spam_filter.steps[0][1], spam_filter.steps[1][1]`. Then `order = np.argsort(-score, kind="stable")` and `vec.get_feature_names_out()[order[:5]]`.
---solution
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
import numpy as np

messages = [
    "WIN a FREE prize now", "Free entry to win cash", "Claim your free prize money now",
    "Urgent: you won a cash prize", "Cheap loans, click now to claim", "Win free tickets, click here",
    "Exclusive offer: free cash bonus", "You have been selected to win money",
    "Are we still on for lunch tomorrow?", "Can you send me the lab report", "Meeting moved to 3pm",
    "Happy birthday! See you tonight", "Did you finish the homework", "Let's grab coffee after class",
    "The experiment results look good", "Call me when you get home",
]
labels = ["spam"] * 8 + ["ham"] * 8
new_messages = ["Free cash prize, click now!", "See you at lunch", "Claim your money", "Report for the meeting"]

spam_filter = make_pipeline(CountVectorizer(), MultinomialNB()).fit(messages, labels)
predictions = [str(p) for p in spam_filter.predict(new_messages)]

vec, nb = spam_filter.steps[0][1], spam_filter.steps[1][1]
score = nb.feature_log_prob_[1] - nb.feature_log_prob_[0]
order = np.argsort(-score, kind="stable")
spam_words = [str(w) for w in vec.get_feature_names_out()[order[:5]]]

for msg, p in zip(new_messages, predictions):
    print(f"{p:>4}  {msg}")
print("spammiest words:", spam_words)
:::

:::exercise tree-depth | 🌳 How deep should the tree grow? | 2
Decision trees overfit when they grow too deep. Using the breast-cancer dataset (569 tumours, 30 measurements, benign or malignant):

1. Split with `train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)`
2. For each `max_depth` from **1 to 10**, fit `DecisionTreeClassifier(max_depth=depth, random_state=0)` on the training set
3. Record the accuracies in two lists, `train_acc` and `test_acc` (10 floats each)
4. `best_depth`: the depth with the highest **test** accuracy (smallest depth if tied)
5. `gap_at_10`: train minus test accuracy at depth 10, rounded to 3 decimals. A big gap means overfitting
---starter
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)

train_acc = []
test_acc = []
best_depth = 0
gap_at_10 = 0
---tests
import numpy as _np
from sklearn.model_selection import train_test_split as _tts
from sklearn.tree import DecisionTreeClassifier as _T
a, b, c, d = _tts(X, y, test_size=0.3, random_state=0, stratify=y)
tr, te = [], []
for k in range(1, 11):
    m = _T(max_depth=k, random_state=0).fit(a, c)
    tr.append(float(m.score(a, c))); te.append(float(m.score(b, d)))
# test: Training accuracies for depths 1–10
assert len(train_acc) == 10 and _np.allclose(train_acc, tr), f"train_acc should have 10 values; got {_np.round(train_acc, 3).tolist()}"
# test: Test accuracies for depths 1–10
assert len(test_acc) == 10 and _np.allclose(test_acc, te), f"test_acc should have 10 values; got {_np.round(test_acc, 3).tolist()}"
# test: Best depth
want = int(_np.argmax(te)) + 1
assert best_depth == want, f"best_depth should be {want}, got {best_depth}"
# test: Overfitting gap at depth 10
assert gap_at_10 == round(tr[9] - te[9], 3), f"gap_at_10 should be {round(tr[9] - te[9], 3)}, got {gap_at_10}"
---hint
Inside a `for depth in range(1, 11):` loop, create the tree, `.fit(X_train, y_train)`, then append `tree.score(X_train, y_train)` and `tree.score(X_test, y_test)`.
---hint
`best_depth = int(np.argmax(test_acc)) + 1` (`argmax` returns the first maximum, which is the smallest depth).
---solution
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

train_acc = []
test_acc = []
for depth in range(1, 11):
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_train, y_train)
    train_acc.append(float(tree.score(X_train, y_train)))
    test_acc.append(float(tree.score(X_test, y_test)))
best_depth = int(np.argmax(test_acc)) + 1
gap_at_10 = round(train_acc[9] - test_acc[9], 3)

for d, (a, b) in enumerate(zip(train_acc, test_acc), start=1):
    print(f"depth {d:2}: train {a:.3f}  test {b:.3f}")
print("best depth:", best_depth, " gap at 10:", gap_at_10)
:::

## Real data is messy

Data scientists like to joke that 80% of the job is **cleaning** data. Real files have missing values, inconsistent spelling, numbers stored as text and duplicate rows. pandas has a tool for each of these.

## Missing values

pandas marks missing data as `NaN` ("not a number"). Find and handle it:

```python
import pandas as pd
import numpy as np

df = pd.DataFrame({
    "station": ["A", "B", "C", "D", "E"],
    "temp": [21.4, np.nan, 19.8, 22.6, np.nan],
    "humidity": [55, 61, None, 48, 50],
})
print(df.isna())                 # True where missing
print(df.isna().sum())           # missing count per column
print(df.dropna())               # drop rows with ANY missing value
print(df["temp"].fillna(df["temp"].mean()).round(1))   # fill with the mean
print("mean ignores NaN:", df["temp"].mean().round(2))
```

## Cleaning text and types

```python
import pandas as pd

raw = pd.DataFrame({
    "name": ["  alice ", "BOB", "Charlie", "alice"],
    "score": ["85", "92", "n/a", "85"],
    "joined": ["2024-01-15", "2023-11-02", "2024-03-30", "2024-01-15"],
})
raw["name"] = raw["name"].str.strip().str.title()          # tidy text
raw["score"] = pd.to_numeric(raw["score"], errors="coerce")  # bad values → NaN
raw["joined"] = pd.to_datetime(raw["joined"])
print(raw)
print(raw.dtypes)
print(raw.duplicated())                                     # repeated rows
print(raw.drop_duplicates())
print(raw["name"].replace({"Bob": "Robert"}))
```

## groupby: split, apply, combine

`groupby` is the heart of data analysis. It **splits** the rows into groups by a column, **applies** a calculation to each group, and **combines** the results:

```python
import pandas as pd

sales = pd.DataFrame({
    "region": ["North", "South", "North", "East", "South", "East", "North"],
    "product": ["tea", "tea", "coffee", "tea", "coffee", "coffee", "tea"],
    "units": [30, 12, 25, 40, 18, 22, 15],
    "price": [2.5, 2.5, 3.0, 2.5, 3.0, 3.0, 2.5],
})
sales["revenue"] = sales["units"] * sales["price"]

print(sales.groupby("region")["revenue"].sum())
print(sales.groupby("product")["units"].mean())
print(sales.groupby("region").size())                       # rows per group
print(sales.groupby(["region", "product"])["units"].sum())  # two keys
print(sales.groupby("region")["revenue"].agg(["sum", "mean", "max"]))
```

`.agg()` with a dictionary gives different calculations to different columns:

```python
import pandas as pd
sales = pd.DataFrame({
    "region": ["North", "South", "North", "East", "South", "East", "North"],
    "units": [30, 12, 25, 40, 18, 22, 15],
    "revenue": [75.0, 30.0, 75.0, 100.0, 54.0, 66.0, 37.5],
})
summary = sales.groupby("region").agg(total_units=("units", "sum"),
                                      avg_revenue=("revenue", "mean"),
                                      orders=("units", "count"))
print(summary.sort_values("total_units", ascending=False))
```

## Combining tables: merge

Like a database join, `merge` lines up rows from two tables that share a key column:

```python
import pandas as pd

students = pd.DataFrame({"id": [1, 2, 3, 4], "name": ["Ana", "Ben", "Chen", "Dee"]})
grades = pd.DataFrame({"id": [1, 1, 2, 3, 3, 3], "grade": [88, 92, 75, 95, 89, 91]})

merged = students.merge(grades, on="id")                # only matching ids
print(merged)
print(merged.groupby("name")["grade"].mean())
print(students.merge(grades, on="id", how="left"))      # keep every student
```

## Reshaping with pivot_table

```python
import pandas as pd
sales = pd.DataFrame({
    "region": ["North", "South", "North", "East", "South", "East", "North"],
    "product": ["tea", "tea", "coffee", "tea", "coffee", "coffee", "tea"],
    "units": [30, 12, 25, 40, 18, 22, 15],
})
table = sales.pivot_table(index="region", columns="product", values="units", aggfunc="sum", fill_value=0)
print(table)
```

## apply and map: your own functions

```python
import pandas as pd

df = pd.DataFrame({"temp_c": [-5, 3, 12, 25, 31]})
def feel(t):
    if t < 0:
        return "freezing"
    if t < 15:
        return "cool"
    if t < 28:
        return "warm"
    return "hot"
df["feel"] = df["temp_c"].apply(feel)
df["temp_f"] = df["temp_c"].map(lambda c: c * 9 / 5 + 32)
print(df)
```

:::book
- *Python for Data Analysis*: Ch. 7, "Data Cleaning and Preparation", Ch. 8, "Data Wrangling: Join, Combine, and Reshape", and Ch. 10, "Data Aggregation and Group Operations"
:::

## Exercises

:::exercise messy-survey | 🧽 Clean the messy survey | 2
A web survey was filled in by careless humans. Clean `raw` into a DataFrame called `clean`:

1. `name`: strip the spaces and use Title Case (`"  aLIce "` → `"Alice"`)
2. `age`: convert to numbers. Anything that isn't a number becomes `NaN` (use `pd.to_numeric(..., errors="coerce")`)
3. `city`: fill the missing values with `"Unknown"`
4. Drop duplicate rows (after cleaning, some people turn out to have answered twice), then reset the index to 0, 1, 2…

Then compute `mean_age` (ignoring missing ages, rounded to 1 decimal) and `n_people` (rows in `clean`).
---starter
import pandas as pd
import numpy as np

raw = pd.DataFrame({
    "name": ["  aLIce ", "Bob", "charlie", "Alice", " DIANA", "bob "],
    "age": ["34", "29", "unknown", "34", "41", "29"],
    "city": ["Porto", "Lyon", None, "Porto", np.nan, "Lyon"],
})

clean = raw.copy()
mean_age = 0
n_people = 0

print(clean)
---tests
import pandas as _pd
# test: Names are tidy
assert clean["name"].tolist() == ["Alice", "Bob", "Charlie", "Diana"], f"After cleaning and removing duplicates the names should be Alice, Bob, Charlie, Diana; got {clean['name'].tolist()}"
# test: Ages are numbers
assert _pd.api.types.is_numeric_dtype(clean["age"]), "age should be a numeric column (use pd.to_numeric)."
assert clean["age"].isna().sum() == 1, "Charlie's 'unknown' age should be NaN."
# test: Missing cities filled
assert clean["city"].tolist() == ["Porto", "Lyon", "Unknown", "Unknown"], f"Got cities {clean['city'].tolist()}"
# test: Duplicates removed, index reset
assert len(clean) == 4 and clean.index.tolist() == [0, 1, 2, 3], "There should be 4 people with index 0, 1, 2, 3."
# test: Summary numbers
assert mean_age == 34.7 and n_people == 4, f"mean_age should be 34.7 and n_people 4; got {mean_age} and {n_people}"
---hint
`clean["name"] = clean["name"].str.strip().str.title()`
---hint
`clean["age"] = pd.to_numeric(clean["age"], errors="coerce")` and `clean["city"] = clean["city"].fillna("Unknown")`.
---hint
`clean = clean.drop_duplicates().reset_index(drop=True)`. Clean the columns *before* dropping duplicates, otherwise "Bob" and "bob " look different.
---solution
import pandas as pd
import numpy as np

raw = pd.DataFrame({
    "name": ["  aLIce ", "Bob", "charlie", "Alice", " DIANA", "bob "],
    "age": ["34", "29", "unknown", "34", "41", "29"],
    "city": ["Porto", "Lyon", None, "Porto", np.nan, "Lyon"],
})

clean = raw.copy()
clean["name"] = clean["name"].str.strip().str.title()
clean["age"] = pd.to_numeric(clean["age"], errors="coerce")
clean["city"] = clean["city"].fillna("Unknown")
clean = clean.drop_duplicates().reset_index(drop=True)

mean_age = round(clean["age"].mean(), 1)
n_people = len(clean)
print(clean)
:::

:::exercise region-sales | 🗺️ Sales by region | 2
A shop chain's orders are in `orders.csv` (`region,product,units,price`).

1. Read the file into `df` and add a `revenue` column (`units × price`)
2. `by_region`: total revenue per region, as a Series sorted from **highest** to lowest
3. `top_region`: the name of the region with the most revenue
4. `units_per_product`: a **dict** of product → total units sold
5. `orders_per_region`: a dict of region → number of orders (rows)
---starter
import pandas as pd

df = None
by_region = None
top_region = ""
units_per_product = {}
orders_per_region = {}
---setup
with open("orders.csv", "w") as f:
    f.write("""region,product,units,price
North,lamp,4,25.0
South,chair,2,80.0
East,lamp,10,25.0
North,desk,1,240.0
West,chair,6,80.0
South,lamp,3,25.0
East,desk,2,240.0
West,lamp,1,25.0
North,chair,3,80.0
East,chair,1,80.0
""")
---tests
import pandas as _pd
# test: Reads the file and adds revenue
assert isinstance(df, _pd.DataFrame) and "revenue" in df.columns and df["revenue"].sum() == 2130.0, "Read orders.csv and add df['revenue'] = df['units'] * df['price'] (total 2130.0)."
# test: Revenue per region, sorted
assert by_region is not None and by_region.index.tolist() == ["East", "North", "West", "South"], f"by_region should be sorted East, North, West, South; got {None if by_region is None else by_region.index.tolist()}"
assert by_region.tolist() == [810.0, 580.0, 505.0, 235.0], f"Totals should be [810.0, 580.0, 505.0, 235.0]; got {by_region.tolist()}"
# test: Top region
assert top_region == "East", f"top_region should be 'East', got {top_region!r}"
# test: Units per product
assert units_per_product == {"chair": 12, "desk": 3, "lamp": 18}, f"Got {units_per_product}"
# test: Orders per region
assert orders_per_region == {"East": 3, "North": 3, "South": 2, "West": 2}, f"Got {orders_per_region}"
---hint
`df.groupby("region")["revenue"].sum().sort_values(ascending=False)`
---hint
`by_region.index[0]` is the top region (the first label after sorting).
---hint
A grouped Series turns into a dict with `.to_dict()`, e.g. `df.groupby("product")["units"].sum().to_dict()`. For row counts use `.size()`.
---solution
import pandas as pd

df = pd.read_csv("orders.csv")
df["revenue"] = df["units"] * df["price"]
by_region = df.groupby("region")["revenue"].sum().sort_values(ascending=False)
top_region = by_region.index[0]
units_per_product = df.groupby("product")["units"].sum().to_dict()
orders_per_region = df.groupby("region").size().to_dict()
print(by_region)
:::

:::exercise band-gaps | 🔬 Merging band-gap experiments | 3
Two spreadsheets from the lab: `samples` describes each thin film, and `runs` holds repeated band-gap measurements (several runs per sample).

1. `merged`: combine them on `sample_id` (keep only samples that have runs)
2. `gap_by_material`: a dict of material → mean band gap over all its runs, rounded to **3 decimals**
3. `summary`: a DataFrame indexed by `sample_id` with columns `mean_gap` (mean, rounded to 3) and `n_runs` (count), using `groupby(...).agg(...)`
4. `thin_films`: a sorted **list** of the `sample_id`s with thickness **below 100 nm** that have runs
---starter
import pandas as pd

samples = pd.DataFrame({
    "sample_id": ["T1", "T2", "Z1", "Z2", "S1"],
    "material": ["TiO2", "TiO2", "ZnO", "ZnO", "SnO2"],
    "thickness_nm": [80, 150, 95, 60, 120],
})
runs = pd.DataFrame({
    "sample_id": ["T1", "T1", "T2", "T2", "T2", "Z1", "Z1", "Z2", "T1"],
    "band_gap_eV": [3.21, 3.19, 3.24, 3.22, 3.26, 3.30, 3.28, 3.35, 3.20],
})

merged = None
gap_by_material = {}
summary = None
thin_films = []
---tests
# test: Tables are merged
assert merged is not None and len(merged) == 9 and {"material", "band_gap_eV", "thickness_nm"} <= set(merged.columns), "merged should have 9 rows with material, thickness_nm and band_gap_eV columns."
assert "S1" not in merged["sample_id"].tolist(), "S1 has no runs, so it shouldn't be in merged (use the default inner merge)."
# test: Mean band gap per material
assert gap_by_material == {"TiO2": 3.22, "ZnO": 3.31}, f"gap_by_material should be {{'TiO2': 3.22, 'ZnO': 3.31}}, got {gap_by_material}"
# test: Summary table per sample
assert summary is not None and summary.index.tolist() == ["T1", "T2", "Z1", "Z2"], f"summary should be indexed by T1, T2, Z1, Z2; got {None if summary is None else summary.index.tolist()}"
assert summary["n_runs"].tolist() == [3, 3, 2, 1], f"n_runs should be [3, 3, 2, 1], got {summary['n_runs'].tolist()}"
assert summary["mean_gap"].tolist() == [3.2, 3.24, 3.29, 3.35], f"mean_gap should be [3.2, 3.24, 3.29, 3.35], got {summary['mean_gap'].tolist()}"
# test: Thin films with runs
assert thin_films == ["T1", "Z1", "Z2"], f"thin_films should be ['T1', 'Z1', 'Z2'], got {thin_films}"
---hint
`merged = samples.merge(runs, on="sample_id")`
---hint
`merged.groupby("material")["band_gap_eV"].mean().round(3).to_dict()`
---hint
`merged.groupby("sample_id").agg(mean_gap=("band_gap_eV", "mean"), n_runs=("band_gap_eV", "count"))`, then round the `mean_gap` column. For `thin_films`: `sorted(merged[merged["thickness_nm"] < 100]["sample_id"].unique())`.
---solution
import pandas as pd

samples = pd.DataFrame({
    "sample_id": ["T1", "T2", "Z1", "Z2", "S1"],
    "material": ["TiO2", "TiO2", "ZnO", "ZnO", "SnO2"],
    "thickness_nm": [80, 150, 95, 60, 120],
})
runs = pd.DataFrame({
    "sample_id": ["T1", "T1", "T2", "T2", "T2", "Z1", "Z1", "Z2", "T1"],
    "band_gap_eV": [3.21, 3.19, 3.24, 3.22, 3.26, 3.30, 3.28, 3.35, 3.20],
})

merged = samples.merge(runs, on="sample_id")
gap_by_material = merged.groupby("material")["band_gap_eV"].mean().round(3).to_dict()
summary = merged.groupby("sample_id").agg(mean_gap=("band_gap_eV", "mean"),
                                          n_runs=("band_gap_eV", "count"))
summary["mean_gap"] = summary["mean_gap"].round(3)
thin_films = sorted(merged[merged["thickness_nm"] < 100]["sample_id"].unique().tolist())
print(summary)
:::

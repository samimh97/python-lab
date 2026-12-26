## Tables, the pandas way

Most real data comes as **tables**: rows of observations, columns of measurements. **pandas** is Python's spreadsheet-on-steroids. Its two building blocks are:

- **Series**: a single labelled column of values
- **DataFrame**: a table of columns, each one a Series, sharing a row **index**

:::note First run
`import pandas` downloads the library the first time (about 10 MB), so give it a few seconds.
:::

```python
import pandas as pd

s = pd.Series([4.2, 3.9, 5.1], index=["Mon", "Tue", "Wed"], name="rain_mm")
print(s)
print(s["Tue"], s.mean())

df = pd.DataFrame({
    "city": ["Lisbon", "Oslo", "Cairo", "Lima", "Tokyo"],
    "temp_c": [22, 8, 34, 19, 26],
    "rain_mm": [1.2, 5.6, 0.0, 0.4, 3.1],
})
print(df)
```

## Loading data

In real work you load files: `pd.read_csv("file.csv")`, `pd.read_excel(...)`, `pd.read_json(...)`. Here we create a CSV first, then read it:

```python
import pandas as pd

with open("cities.csv", "w") as f:
    f.write("""city,country,population_m,area_km2,founded
Lisbon,Portugal,0.55,100,1200
Oslo,Norway,0.71,454,1040
Cairo,Egypt,10.1,3085,969
Lima,Peru,10.0,2672,1535
Tokyo,Japan,14.0,2194,1457
Nairobi,Kenya,4.4,696,1899
""")

df = pd.read_csv("cities.csv")
print(df.head(3))          # first rows
print(df.shape)            # (rows, columns)
print(df.dtypes)           # the type of each column
print(df.describe().round(1))   # quick statistics for numeric columns
```

## Selecting columns and rows

```python
import pandas as pd
df = pd.DataFrame({
    "city": ["Lisbon", "Oslo", "Cairo", "Lima", "Tokyo", "Nairobi"],
    "country": ["Portugal", "Norway", "Egypt", "Peru", "Japan", "Kenya"],
    "population_m": [0.55, 0.71, 10.1, 10.0, 14.0, 4.4],
    "area_km2": [100, 454, 3085, 2672, 2194, 696],
})

print(df["city"])                     # one column → Series
print(df[["city", "population_m"]])   # several columns → DataFrame
print(df.iloc[0])                     # row by POSITION
print(df.iloc[1:3])
df = df.set_index("city")             # use city names as row labels
print(df.loc["Tokyo"])                # row by LABEL
print(df.loc["Cairo", "area_km2"])    # one cell
```

:::tip loc vs iloc
`.loc[...]` uses **labels** (the index values and column names). `.iloc[...]` uses integer **positions**, like a list. Mixing them up is a classic pandas bug.
:::

## Filtering with conditions

Exactly like NumPy masks: a condition on a column gives True/False per row:

```python
import pandas as pd
df = pd.DataFrame({
    "city": ["Lisbon", "Oslo", "Cairo", "Lima", "Tokyo", "Nairobi"],
    "population_m": [0.55, 0.71, 10.1, 10.0, 14.0, 4.4],
    "area_km2": [100, 454, 3085, 2672, 2194, 696],
    "coastal": [True, True, False, True, True, False],
})

big = df[df["population_m"] > 5]
print(big)
print(df[(df["population_m"] > 1) & df["coastal"]])      # and → &, or → |
print(df[df["city"].isin(["Oslo", "Lima"])])
print(df[df["area_km2"].between(400, 2500)])
print(df.query("population_m < 1 and coastal"))
```

## New columns, sorting, counting

```python
import pandas as pd
df = pd.DataFrame({
    "city": ["Lisbon", "Oslo", "Cairo", "Lima", "Tokyo", "Nairobi"],
    "continent": ["Europe", "Europe", "Africa", "S. America", "Asia", "Africa"],
    "population_m": [0.55, 0.71, 10.1, 10.0, 14.0, 4.4],
    "area_km2": [100, 454, 3085, 2672, 2194, 696],
})

df["density"] = (df["population_m"] * 1_000_000 / df["area_km2"]).round()
print(df.sort_values("density", ascending=False))
print(df["continent"].value_counts())
print("Total population:", df["population_m"].sum(), "million")
print("Densest:", df.loc[df["density"].idxmax(), "city"])
print(df["city"].str.upper().tolist())      # .str gives string methods for a column
```

:::book
- *Python for Data Analysis*: Ch. 5, "Getting Started with pandas" (Series, DataFrame, indexing, selection, filtering, sorting) and Ch. 6, "Data Loading, Storage, and File Formats"
:::

## Exercises

:::exercise planets | 🪐 Planet explorer | 1
The `planets` DataFrame holds facts about the solar system. Find:

- `many_moons`: a **list** of the names of planets with **more than 10** moons, in the table's order
- `largest`: the **name** of the planet with the biggest diameter
- a new column `diameter_earths`: each diameter divided by Earth's diameter (12,742 km), rounded to 2 decimals
- `rocky`: a DataFrame with only the planets whose `type` is `"rocky"`
---starter
import pandas as pd

planets = pd.DataFrame({
    "name": ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"],
    "type": ["rocky", "rocky", "rocky", "rocky", "gas giant", "gas giant", "ice giant", "ice giant"],
    "diameter_km": [4879, 12104, 12742, 6779, 139820, 116460, 50724, 49244],
    "moons": [0, 0, 1, 2, 95, 146, 28, 16],
})

many_moons = []
largest = ""
rocky = None

print(planets)
---tests
# test: Planets with more than 10 moons
assert many_moons == ["Jupiter", "Saturn", "Uranus", "Neptune"], f"many_moons should be ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], got {many_moons}"
assert isinstance(many_moons, list), "Turn the result into a list with .tolist()."
# test: Largest planet
assert largest == "Jupiter", f"largest should be 'Jupiter', got {largest!r}"
# test: diameter_earths column
assert "diameter_earths" in planets.columns, "Add the column planets['diameter_earths']."
assert planets["diameter_earths"].tolist() == [0.38, 0.95, 1.0, 0.53, 10.97, 9.14, 3.98, 3.86], f"Got {planets['diameter_earths'].tolist()}"
# test: Rocky planets only
assert rocky is not None and rocky["name"].tolist() == ["Mercury", "Venus", "Earth", "Mars"], "rocky should contain Mercury, Venus, Earth and Mars."
---hint
`planets[planets["moons"] > 10]["name"].tolist()`
---hint
`planets.loc[planets["diameter_km"].idxmax(), "name"]`: `idxmax()` gives the index label of the largest value.
---hint
`planets["diameter_earths"] = (planets["diameter_km"] / 12742).round(2)`
---solution
import pandas as pd

planets = pd.DataFrame({
    "name": ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"],
    "type": ["rocky", "rocky", "rocky", "rocky", "gas giant", "gas giant", "ice giant", "ice giant"],
    "diameter_km": [4879, 12104, 12742, 6779, 139820, 116460, 50724, 49244],
    "moons": [0, 0, 1, 2, 95, 146, 28, 16],
})

many_moons = planets[planets["moons"] > 10]["name"].tolist()
largest = planets.loc[planets["diameter_km"].idxmax(), "name"]
planets["diameter_earths"] = (planets["diameter_km"] / 12742).round(2)
rocky = planets[planets["type"] == "rocky"]

print(planets)
:::

:::exercise cafe-sales | ☕ Café sales analyst | 2
A café's orders for one morning are in `sales.csv` (columns `time,item,qty,unit_price`).

1. Read it into `df`
2. Add a column `revenue` = `qty` × `unit_price`
3. `total_revenue`: the sum of revenue, rounded to 2 decimals
4. `croissant_orders`: in how many **orders** (rows) a croissant was bought (use `value_counts()`)
5. `biggest_order`: the `item` of the row with the largest revenue
6. `big_orders`: the rows with `qty` of **3 or more**, sorted by `revenue` from **highest** to lowest
---starter
import pandas as pd

df = None
total_revenue = 0
croissant_orders = 0
biggest_order = ""
big_orders = None
---setup
with open("sales.csv", "w") as f:
    f.write("""time,item,qty,unit_price
08:02,Espresso,1,2.20
08:05,Croissant,2,2.80
08:11,Latte,1,3.60
08:15,Croissant,4,2.80
08:22,Espresso,3,2.20
08:30,Muffin,1,3.10
08:41,Latte,2,3.60
08:47,Croissant,1,2.80
08:55,Cake slice,5,4.50
09:03,Espresso,2,2.20
09:10,Muffin,3,3.10
""")
---tests
import pandas as _pd
# test: Reads the CSV
assert isinstance(df, _pd.DataFrame) and df.shape[0] == 11, "Read sales.csv into df with pd.read_csv (11 rows)."
# test: Revenue column
assert "revenue" in df.columns and round(df["revenue"].iloc[1], 2) == 5.6, "Add df['revenue'] = df['qty'] * df['unit_price']."
# test: Total revenue
assert total_revenue == 78.5, f"total_revenue should be 78.5, got {total_revenue}"
# test: Croissant orders
assert croissant_orders == 3, f"Croissants were in 3 orders, got {croissant_orders}"
# test: Biggest order
assert biggest_order == "Cake slice", f"biggest_order should be 'Cake slice' (22.50), got {biggest_order!r}"
# test: Big orders, sorted
assert big_orders is not None and big_orders["item"].tolist() == ["Cake slice", "Croissant", "Muffin", "Espresso"], f"big_orders should list Cake slice, Croissant, Muffin, Espresso; got {None if big_orders is None else big_orders['item'].tolist()}"
---hint
`df = pd.read_csv("sales.csv")` and then `df["revenue"] = df["qty"] * df["unit_price"]`.
---hint
`df["item"].value_counts()["Croissant"]` counts the rows for each item.
---hint
`df.loc[df["revenue"].idxmax(), "item"]` and `df[df["qty"] >= 3].sort_values("revenue", ascending=False)`.
---solution
import pandas as pd

df = pd.read_csv("sales.csv")
df["revenue"] = df["qty"] * df["unit_price"]
total_revenue = round(df["revenue"].sum(), 2)
croissant_orders = int(df["item"].value_counts()["Croissant"])
biggest_order = df.loc[df["revenue"].idxmax(), "item"]
big_orders = df[df["qty"] >= 3].sort_values("revenue", ascending=False)

print(df)
print("Total:", total_revenue)
:::

:::exercise lab-filter | 🧪 Finding the best samples | 2
Your lab measured the electrical conductivity of thin-film samples at different temperatures. Find the promising ones:

1. `tio2_warm`: the rows where `material` is `"TiO2"` **and** `temp_C` is between 30 and 60 (inclusive)
2. `ranked`: those rows sorted by `conductivity_S_m`, highest first, showing **only** the columns `sample`, `temp_C` and `conductivity_S_m`, with a fresh index 0, 1, 2… (use `reset_index(drop=True)`)
3. `best_sample`: the `sample` name at the top of `ranked`
4. `mean_by_material`: a dict of material → mean conductivity, rounded to 2 decimals (hint: loop over `df["material"].unique()`, or peek at next chapter's `groupby`)
---starter
import pandas as pd

df = pd.DataFrame({
    "sample": ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"],
    "material": ["TiO2", "ZnO", "TiO2", "TiO2", "ZnO", "TiO2", "SnO2", "TiO2", "SnO2"],
    "temp_C": [25, 40, 30, 45, 60, 60, 35, 75, 50],
    "conductivity_S_m": [1.2, 3.4, 2.1, 2.8, 4.0, 3.3, 0.9, 4.1, 1.5],
})

tio2_warm = None
ranked = None
best_sample = ""
mean_by_material = {}
---tests
# test: TiO2 samples between 30 and 60 °C
assert tio2_warm is not None and sorted(tio2_warm["sample"]) == ["S03", "S04", "S06"], f"tio2_warm should be samples S03, S04, S06; got {None if tio2_warm is None else tio2_warm['sample'].tolist()}"
# test: Ranked by conductivity, selected columns
assert ranked is not None and list(ranked.columns) == ["sample", "temp_C", "conductivity_S_m"], "ranked should have exactly the columns sample, temp_C, conductivity_S_m"
assert ranked["sample"].tolist() == ["S06", "S04", "S03"], f"ranked order should be S06, S04, S03; got {ranked['sample'].tolist()}"
# test: Fresh index
assert ranked.index.tolist() == [0, 1, 2], f"ranked should have index 0, 1, 2; got {ranked.index.tolist()}"
# test: Best sample
assert best_sample == "S06", f"best_sample should be 'S06', got {best_sample!r}"
# test: Mean conductivity per material
assert mean_by_material == {"TiO2": 2.7, "ZnO": 3.7, "SnO2": 1.2}, f"mean_by_material should be {{'TiO2': 2.7, 'ZnO': 3.7, 'SnO2': 1.2}}, got {mean_by_material}"
---hint
`df[(df["material"] == "TiO2") & df["temp_C"].between(30, 60)]`
---hint
`tio2_warm.sort_values("conductivity_S_m", ascending=False)[["sample", "temp_C", "conductivity_S_m"]].reset_index(drop=True)`
---hint
`best_sample = ranked.loc[0, "sample"]`. For the means: `{m: round(df[df["material"] == m]["conductivity_S_m"].mean(), 2) for m in df["material"].unique()}`
---solution
import pandas as pd

df = pd.DataFrame({
    "sample": ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09"],
    "material": ["TiO2", "ZnO", "TiO2", "TiO2", "ZnO", "TiO2", "SnO2", "TiO2", "SnO2"],
    "temp_C": [25, 40, 30, 45, 60, 60, 35, 75, 50],
    "conductivity_S_m": [1.2, 3.4, 2.1, 2.8, 4.0, 3.3, 0.9, 4.1, 1.5],
})

tio2_warm = df[(df["material"] == "TiO2") & df["temp_C"].between(30, 60)]
ranked = (tio2_warm.sort_values("conductivity_S_m", ascending=False)
          [["sample", "temp_C", "conductivity_S_m"]]
          .reset_index(drop=True))
best_sample = ranked.loc[0, "sample"]
mean_by_material = {m: round(df[df["material"] == m]["conductivity_S_m"].mean(), 2)
                    for m in df["material"].unique()}
print(ranked)
:::

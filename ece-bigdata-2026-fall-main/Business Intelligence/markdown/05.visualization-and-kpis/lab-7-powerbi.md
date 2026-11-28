---
sourcePdf: LAB 7.pdf
duration: 2 hours
---

# Lab 7: Creating a Sales Dashboard with Power BI Desktop

**Tool:** Power BI Desktop · **Dataset:** `SuperStore_Sales.csv`

## Exercise 1 — Importing & Cleaning Data (Power Query)

1. Open Power BI Desktop → **Get Data → Text/CSV** → select `SuperStore_Sales.csv`.
2. **Crucial step:** Do NOT click *Load* — click **Transform Data** to open the **Power Query Editor**.
3. If data is merged in `Column1`: *Home → Split Column → By Delimiter → Comma*.
4. Click **Use First Row as Headers**.
5. Fix data types: `Sales` & `Profit` → **Decimal Number** (`1.2`), `Date_Commande` → **Date**.
6. Click **Close & Apply** (verify 8 columns, 50 rows in Data View).

## Exercise 2 — Creating Dynamic KPIs with DAX Measures

Right-click the table → **New Measure**:

```dax
Revenue = SUM(Feuil1[Ventes])
Total Margin = SUM(Feuil1[Profit])
```

*(Measures appear with a calculator icon and recalculate dynamically with every filter/slicer!)*

## Exercise 3 — Core Visuals

1. **KPI Card:** Choose Card (`123`) → drag `Revenue` into Value.
2. **Clustered Bar/Column Chart:** X-axis = `Category`, Y-axis = `Revenue`.
3. **Line Chart:** X-axis = `Date_Commande`, Y-axis = `Total Margin`.
   - *Tip:* If the curve looks jagged ("ECG zigzag"), change the date hierarchy from Day to **Month** for a smooth trend!

## Exercise 4 — Interactive Slicers (Filters)

1. Add a **Slicer** (*Segment*) visual for `Region`, and a second Slicer for `Vendor`.
2. Clicking `"North"` dynamically cross-filters every visual on the canvas.
3. Arrange layout cleanly (KPI top-left, slicers top-right, charts below) and add a title via *Insert → Text Box*.

## Exercise 5 — Advanced Visual Analysis & Storytelling (Treemap)

Goal: Show `Total Margin` by `Region` with **losses in red** and **profits in green**:

1. Add Page 2 → insert a **Treemap** (`Category = Region`, `Values = Total Margin`; leave `Details` empty).
2. Open *Format (paintbrush) → Visual → Colors → `fx` (Conditional Formatting)*:
   - Style: **Gradient**, based on `Total Margin`
   - Minimum = **Red**, Center (`0`) = **Light Gray**, Maximum = **Green**.
3. Add a **Text Box** for **Data Storytelling** summarizing the insight (e.g., South is highly profitable in green, while East suffers critical losses in red requiring action).
4. Save as `.pbix`.

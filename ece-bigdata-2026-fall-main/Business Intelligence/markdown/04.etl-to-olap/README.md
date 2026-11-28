---
sourcePdf: chapter 4.pdf
duration: 2 hours
---

# From ETL to OLAP: Building Reliable Data Warehouses

## Course Objectives

- Understand the role of **ETL processes** in feeding the Data Warehouse
- Ensure data quality through cleaning, transformation, and governance
- Handle **missing, noisy, inconsistent, and duplicated data**
- Master **OLAP operations** for multidimensional cube analysis (restructuring, granularity, set-based)

## Part 1: Data Warehouse Feeding & ETL

Once the dimensional model is designed, the warehouse is fed from multiple heterogeneous sources guided by **metadata rules**. An **ETL (Extract, Transform, Load)** solution automates this process.

### 1. Extraction
- Identify which source data is actually relevant for decision-making (e.g., extract only postal code instead of full street address if sufficient).
- Implement extractors via standard interfaces (**ODBC / JDBC**) converting raw data into a common format.

| Extraction Type | Definition | Use Cases |
| --- | --- | --- |
| **Complete (Full) Extraction** | Captures all data at a point in time | Initial warehouse load; full refresh after major source changes |
| **Incremental Extraction** | Captures only data added or modified since the last load | **Real-time extraction** (immediate sync) or **Deferred/periodic extraction** (scheduled batches) |

### 2. Transformation & Data Cleaning

Studies show **5% to 30% of real-world source data** contains quality issues! Poor data quality directly causes misleading analytics.

#### Common Data Quality Problems & Remedies

| Problem | Definition | Techniques & Examples |
| --- | --- | --- |
| **Missing Data** | Attributes have null or blank values | Ignore records; fill manually; replace with global constant (`"unknown"`); impute with **mean** or **most probable value** |
| **Noisy Data** | Random measurement errors, typos, exceptions | **Smoothing**: **Binning** (smooth by bin mean/median/boundaries), **Clustering** (detect & remove outliers), **Regression** (fit a function) |
| **Conflicts** | Inconsistencies across multiple sources | **Structural conflict** (one system stores `age`, another `birthdate`); **Representation conflict** (`YYYY-MM-DD` vs `MM/DD/YY`) |
| **Conversion** | Different formats for the same attribute | Date standardization (`"24 FEB 2011"` vs `"24/02/2011"` vs `"02/24/2011"`) |
| **Field Decoding** | Different names or cryptic codes across sources | Standardize column names (`num-client` vs `client-id`); consolidate values (`["M","F"]` vs `["male","female"]` vs `[1,2]`); decode codes (`"AC"`, `"IN"`, `"SU"` → active, inactive, suspended) |
| **Duplicated / Composite Data** | Redundant or overlapping fields across sources | **Splitting** complex fields (`full_name` → first, middle, last); **Merging** attributes from multiple sources (Source 1: code+type + Source 2: size+color) |

### 3. Loading
Transfers the cleaned, validated, integrated data into the target Data Warehouse or Data Marts (initial vs. incremental loads).

## Part 2: OLAP Operations (Multidimensional Cube Analysis)

OLAP operations are organized into **3 main families**:

| Operation Family | Description | Operations | Objective |
| --- | --- | --- | --- |
| **Restructuring** | Changes how the cube is structured/displayed | **Rotate (Pivot)**, **Switch**, **Split**, **Nest**, **Push** | View data from different angles |
| **Granularity** | Navigates up or down dimension hierarchies | **Roll-up**, **Drill-down** | Summarize or expand level of detail |
| **Set-Based** | Selects or combines subsets of the cube | **Slice**, **Dice**, **Join (Drill-across)** | Filter or combine specific subcubes |

### 1. Structural Restructuring Operations

1. **Rotate / Pivot:** Rotates the data cube around one of its axes to display a different set of faces (e.g., switching main axis from `Year` to `Product` to compare products across years and regions). Selects *faces*, not members.
2. **Switch (Permutation):** Swaps the ordering/positions of members *within* a dimension without changing the data itself, making visual comparisons easier.
3. **Split (Division):** Breaks a 3D cube into a set of separate 2D tables along one dimension (e.g., `Split(Region)` produces 4 separate 2D tables, one per region).
4. **Nest (Nesting):** Embeds multiple dimensions into a single 2D nested tabular representation for easier comparison.
5. **Push (Pushing):** Moves dimension members directly into the cell values alongside measures.

### 2. Granularity Operations

Dimensions are structured into hierarchies (e.g., `City → Region → Country`, `Day → Month → Quarter → Year`), where the lowest level corresponds to raw warehouse grain.

- **Roll-up (Aggregation):** Moves **up** the hierarchy to a coarser, more summarized level (e.g., daily sales → monthly or yearly totals; cities → regions).
- **Drill-down (Downward Drilling):** Reverse of Roll-up — moves **down** to a finer level of detail (or adds a new dimension such as weekend vs. weekday, or Region → City) to explain anomalies in summary numbers.

### 3. Set-Based Operations

- **Slice:** Fixes **one** dimension to a **single value**, projecting a 3D cube down to a **2D slice** (e.g., sales for `Year = 2023` only).
- **Dice:** Applies filters on **multiple dimensions** (ranges or sets of values) to extract a smaller **subcube** (e.g., `Year IN (2022, 2023)` AND `Region = 'Europe'` AND `Category = 'Electronics'`).
- **Join / Drill-across:** Combines measures across multiple fact tables / cubes sharing conformed dimensions.

## Conclusion

Reliable BI depends on combining disciplined **ETL + Data Cleaning + Governance** (fixing missing, noisy, conflicting, and duplicated data) with **OLAP multidimensional operations** (Restructuring, Granularity, Slice & Dice) for trustworthy decision-making.

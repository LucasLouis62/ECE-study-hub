---
duration: 20 min
---

# Module 02: Chart Encodings, Distributions & Redesigning Misleading Charts

## 1. The 5-Stage Reading & Building Chain
**Question → Observations → Calculation → Marks → Interpretation**
- If the calculation is wrong, styling cannot fix the analysis.
- **Same `ax.bar()`, 4 different analyses:** Counts (`value_counts()`), Mean (`groupby().mean()`), Median (`groupby().median()`), Proportion (`counts / len(selected)`). Changing the title alone never changes the calculation, unit, or interpretation!

### Critical Pandas / Matplotlib Traps
- **Never sort values separately from labels:**
  ```python
  # CORRECT — values and index labels stay paired
  ordered = selected_counts.sort_values()
  ax.barh(ordered.index, ordered.to_numpy())

  # WRONG — labels stay unsorted while numbers move!
  ax.barh(selected_counts.index, np.sort(selected_counts.to_numpy()))
  ```
- **Bar vs Dot Plot (`ax.scatter`):** Bars encode magnitude by **length** (MUST start at **zero**!). Dot plots encode by **position** along a scale.

## 2. Understanding Distributions (Histograms & Boxplots)
- **`ax.bar` vs `ax.hist`:** With `ax.bar`, **you aggregate first**; with `ax.hist(values, bins=edges)`, Matplotlib bins & counts all individual rows (`counts.sum() == len(values)`).
- **Bin count sensitivity:** Changing `bins=8` vs `bins=24` changes visual grouping (revealing or hiding multimodality), **not** the underlying measurements.
- **Anatomy of a Boxplot:**
  - **Center line:** Median (50th percentile).
  - **Box:** Middle 50% of observations, from **Q1** (median of lower half) to **Q3** (median of upper half); width = **IQR = Q3 − Q1**.
  - **Whiskers:** Extend to the most extreme observations within **`1.5 × IQR`** (NOT confidence intervals!).
  - **Isolated points:** Unusual by the `1.5 × IQR` rule — **investigate them, never blindly delete them**.
  - **Limitation:** Boxplots hide sample size `n` and multimodality (multiple peaks) → pair with histograms.

## 3. Auditing & Redesigning a Misleading Chart (Iris Sepal Audit)
- **Flaw 1 (Cropped Baseline):** Setting `ax.set_ylim(4.8, 6.8)` on a magnitude bar chart visually exaggerates a true **1.3×** ratio (`virginica` vs `setosa` mean sepal length) into looking **"4× bigger"**.
- **Flaw 2 (Vague Language):** "Bigger" hides the exact metric (`mean sepal length in cm`) and sample scope (`n = 150 historical records, 50/species`).
- **Flaw 3 (Hidden Variance):** Group means alone conceal within-species dispersion and overlap.
- **Fix:** Restore `ylim=(0, ...)` for magnitude bars, compute ratios from the **numbers** (not pixel heights), state variable + unit + sample size `n`, and never generalize a historical snapshot to nature.

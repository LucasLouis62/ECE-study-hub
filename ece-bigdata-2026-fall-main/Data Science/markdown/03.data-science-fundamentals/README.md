---
sourcePdf: Course/Data_Science_Chapter_3_Data_Science_Fundamentals.pdf
duration: 2 hours
---

# Chapter 03 — Data Science Fundamentals

## 1. The CRISP-DM Cycle (6 Iterative Phases)

```text
1. Business Understanding ──► 2. Data Understanding ──► 3. Data Preparation
         ▲                                                      │
         └────── 6. Deployment ◄── 5. Evaluation ◄── 4. Modeling ◄┘
```

CRISP-DM (*Cross-Industry Standard Process for Data Mining*) is **iterative** and ALWAYS starts with **Business Understanding** before touching the data.

## 2. Data Types

| Type | Example | Characteristic |
| --- | --- | --- |
| **Continuous numerical** | Age, income, temperature | Measurable on a continuous scale |
| **Discrete numerical** | Number of children, quantity | Countable integer values |
| **Nominal categorical** | Color, country, category | No natural order |
| **Ordinal categorical** | Satisfaction, school grade | Natural ordering among categories |
| **Text / unstructured** | Customer review, description | Requires NLP processing |
| **Temporal** | Transaction date, timestamp | Chronological order, seasonality |

## 3. Data Quality ("Garbage In, Garbage Out")

| Problem | Typical Cause | Handling Technique |
| --- | --- | --- |
| **Missing values** | Entry error, non-response | Imputation (mean/median/mode), deletion, predictive model |
| **Outliers** | Measurement error, rare event | **IQR** / **z-score** detection, **winsorization** (capping), justified removal |
| **Duplicates** | Merged sources, import bug | Deduplication on unique key |
| **Format inconsistencies** | Heterogeneous sources | Standardization (units, case, dates) |
| **Imbalanced classes** | Rare positive class (fraud) | Over/undersampling, **SMOTE** *(Synthetic Minority Over-sampling Technique)* |

## 4. Data Preparation Pipeline & Exploratory Data Analysis (EDA)

```text
Raw data ──► Cleaning ──► Exploratory Data Analysis (EDA) ──► Feature Engineering ──► Prepared data
```

### Descriptive Statistics (`df.describe()` in pandas)

- **Mean:** Sum / count — **sensitive to outliers**.
- **Median:** Middle sorted value — **most robust to extreme outliers**.
- **Mode:** Most frequent value (used for categorical variables).
- **Standard deviation:** Square root of variance (spread around mean).
- **Quartiles (Q1, Q3):** 25th & 75th percentiles — used for **IQR** (`Q3 - Q1`) outlier detection.
- **Skewness:** Measures asymmetry — guides transformations (**log**, **Box-Cox**).

### Choosing the Right Visualization (`matplotlib` / `seaborn`)

| Chart | Usage | Variables |
| --- | --- | --- |
| **Histogram** | Distribution of a numerical variable | 1 numerical |
| **Box plot** | Spread and outlier detection | 1 numerical (± categorical) |
| **Scatter plot** | Relationship / correlation between two variables | 2 numerical |
| **Bar chart** | Comparing categories | 1 categorical |
| **Correlation heatmap** | Pairwise correlations across numerical features | Several numerical |
| **Time series** | Trend / seasonality over time | 1 numerical + time |

## 5. Feature Engineering & Categorical Encoding

Feature Engineering covers **Selection** (correlation filtering, feature importance), **Transformation** (normalization, standardization, log transform), and **Encoding**:

| Encoding Method | Principle | Advantage | Limitation |
| --- | --- | --- | --- |
| **One-Hot Encoding** | One binary 0/1 column per category | No artificial order | **Dimensional explosion** on high-cardinality features |
| **Label Encoding** | Maps each category to an integer | Compact | Introduces an **artificial numerical order** |
| **Target Encoding** | Replaces category with mean of target `y` | Captures relationship with target | **Risk of data leakage!** |

> **Critical Exam Rule (Data Leakage):** **Target Encoding** (and scalers like `StandardScaler`) MUST always be fitted on the **training set only**, never on the full dataset — otherwise test target information leaks into training!

## 6. Chapter Review Quiz (Official Answers)

1. *First step of CRISP-DM?* → **Business understanding**
2. *How to handle an outlier detected via IQR?* → **Winsorization / justified removal**
3. *Most robust central tendency measure against extreme values?* → **Median**
4. *Best chart for relationship between two numerical variables?* → **Scatter plot**
5. *Main risk of Target Encoding?* → **Data leakage**

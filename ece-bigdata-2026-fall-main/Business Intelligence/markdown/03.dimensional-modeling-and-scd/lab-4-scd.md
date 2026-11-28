---
sourcePdf: TP4.pdf
duration: 1.5 hours
---

# Lab 4: Managing Slowly Changing Dimensions (SCD)

## Learning Objectives

- Differentiate between **SCD Types 1, 2, and 3**
- Implement SCDs in SQL using surrogate keys and validity metadata (`date_start`, `date_end`, `is_current`)
- Understand the impact of SCD choices on **Fact Tables**

## Exercise 1 — Students Moving to a New City

Initial `Dim_Student`:

| nk_student | last_name | first_name | address | diploma |
| --- | --- | --- | --- | --- |
| 101 | Dupont | Alice | Paris | Bac S |
| 102 | Martin | Paul | Lille | Bac ES |

**Tasks:**
1. Create `Dim_Student` with SCD Type 2 columns (`sk_student`, `date_start`, `date_end`, `is_current`).
2. Insert initial 2022 records.
3. In 2023, Alice moves from **Paris** to **Lyon** — apply the update using **SCD Type 1**, **SCD Type 2**, and **SCD Type 3**.

## Exercise 2 — Teachers Changing Specialties

Initial `Dim_Teacher`: `(201, Durand, Sophie, Computer Sci.)` and `(202, Bernard, Karim, Mathematics)`.

**Tasks:**
1. Create `Dim_Teacher` supporting SCD Type 2.
2. In 2024, Sophie Durand switches specialty to **Artificial Intelligence** — show both **SCD Type 1** and **SCD Type 2** implementations.

## Exercise 3 — Impact on Fact Tables

Given `Fact_Grades(sk_student, sk_course, sk_examtype, sk_date, grade)`:

1. When Alice moves to Lyon in 2023 (SCD Type 2), which dimension row version must her **2022** fact record reference? *(The 2022 Paris surrogate key `sk_student = 1`, while 2023 facts reference the new Lyon surrogate key!)*
2. Explain why fact tables must ALWAYS reference the **surrogate key (`sk_student`)** rather than the **natural key (`nk_student`)**. *(Because in SCD Type 2, multiple rows share the same natural key — only the surrogate key uniquely identifies the exact historical version!)*
3. Give a concrete example where SCD Type 1 causes wrong historical analysis.

## Exercise 4 — Choosing the Right SCD Type in Practice

Recommend and justify SCD Type 1, 2, or 3 for each scenario and describe the impact on fact tables:

1. **Student Address** (need current and one previous address → **Type 3**, or **Type 2** if full move history is required)
2. **Teacher Specialty** (need full historical timeline of specialty trends → **Type 2**)
3. **Course Name** (only latest course name matters for reporting → **Type 1**)

---
duration: 60 min
sourcePdf: C2/pres C2.pdf
---

# Module 02: Advanced SQL Queries & Relational Algebra

> Based on Course 2 (`pres C2.pdf` — *The Database Language SQL*, `relationalAlgebra.pdf` — *Relational Algebra*, Jeffrey D. Ullman / Jean-Michel Busca) and Revision Sheet 02.

## 1. SQL Clause Order vs Logical Execution Order

SQL is a **declarative** language: you declare *what* you want, and the DBMS query optimizer decides *how* to execute it.

```sql
SELECT [DISTINCT] attributes_or_expressions   -- 5. Project (and 6. DISTINCT)
FROM tables_and_joins                         -- 1. Cartesian product / Joins
WHERE row_level_condition                     -- 2. Filter individual tuples
GROUP BY grouping_attributes                  -- 3. Partition rows into groups
HAVING group_level_condition                  -- 4. Filter groups
ORDER BY sort_attributes [ASC | DESC];        -- 7. Sort final result
```

- **Written clause order is STRICT.**
- **String matching:** `LIKE` uses `%` (zero or more chars) and `_` (exact single char), e.g. `phone LIKE '%555-____'`.
- **Operator precedence:** `AND` binds tighter than `OR` — always parenthesize mixed `AND`/`OR` predicates.

---

## 2. NULL Values & Three-Valued Logic (3VL)

Comparing **any** value (including `NULL` itself!) with `NULL` using `=`, `<>`, `<`, `>`, `<=`, `>=` evaluates to **`UNKNOWN`** (neither `TRUE` nor `FALSE`).

### 3-Valued Truth Tables

| `A` | `B` | `A OR B` | `A AND B` | `NOT A` |
| :--- | :--- | :--- | :--- | :--- |
| `TRUE` | `UNKNOWN` | **`TRUE`** | `UNKNOWN` | `FALSE` |
| `FALSE` | `UNKNOWN` | `UNKNOWN` | **`FALSE`** | `TRUE` |
| `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | **`UNKNOWN`** |

- **`WHERE` filter rule:** A tuple is kept **if and only if** the `WHERE` condition evaluates to **`TRUE`** (`FALSE` and `UNKNOWN` are both discarded).
- **Law of Excluded Middle FAILS in 3VL:**
  ```sql
  SELECT bar FROM Sells WHERE price < 2.00 OR price >= 2.00;
  ```
  Rows where `price IS NULL` yield `UNKNOWN OR UNKNOWN = UNKNOWN` and are **omitted**!
- **Safe NULL handling:**
  - `x IS NULL` / `x IS NOT NULL` always return `TRUE` or `FALSE`.
  - `COALESCE(p1, p2, ..., pn)` returns the first non-NULL argument (crucial for arithmetic: `SAL + COALESCE(COMM, 0)` because `1500 + NULL = NULL`!).

---

## 3. Multirelation Queries & SQL92 Joins

| Join Type | Syntax | Behavior |
| :--- | :--- | :--- |
| **Cross Join** | `R CROSS JOIN S` (or `FROM R, S`) | Cartesian product: `\|R\| × \|S\|` tuples |
| **Inner Theta Join** | `R [INNER] JOIN S ON <cond>` | Explicit join condition; keeps matching pairs only; keeps duplicate column names |
| **Natural Join** | `R NATURAL [INNER] JOIN S` | Implicitly equates ALL same-named columns and projects out duplicate column copies |
| **Using Join** | `R JOIN S USING (DID)` | Explicit equality on named common column(s), keeping one copy |
| **Outer Join** | `R [LEFT \| RIGHT \| FULL] OUTER JOIN S ON <cond>` | Keeps inner join matches **plus dangling tuples** padded with `NULL` |

### Critical Join Patterns

1. **Self-Join (ordered unique pairs):**
   ```sql
   SELECT b1.name, b2.name
   FROM Beers b1, Beers b2
   WHERE b1.manf = b2.manf AND b1.name < b2.name;
   ```
   Using `<` eliminates both `(Bud, Bud)` and duplicate reversed pairs `(Miller, Bud)`.
2. **Anti-Join (finding missing/unmatched rows):**
   ```sql
   SELECT d.*
   FROM DEPT d
   LEFT JOIN EMP e ON e.DID = d.DID
   WHERE e.EID IS NULL;
   ```
   > **Exam Trap (`ON` vs `WHERE`):** Filtering a right-side column in `WHERE` (e.g., `WHERE e.SAL > 2000`) converts a `LEFT JOIN` into an `INNER JOIN` because `NULL > 2000` is `UNKNOWN`! Put right-side filters in `ON` to keep unmatched left rows.
3. **Finding the Maximum WITHOUT `MAX()` (Self Anti-Join):**
   ```sql
   SELECT e.ENAME
   FROM EMP e
   LEFT JOIN EMP higher ON higher.SAL > e.SAL
   WHERE higher.EID IS NULL AND e.SAL IS NOT NULL;
   ```

---

## 4. Subqueries: Scalar, `IN`, `EXISTS`, `ANY`, `ALL` & Division

### Standalone vs Correlated Subqueries

- **Standalone (Uncorrelated):** Does not reference any outer table alias. Can be executed independently; logically evaluated once.
  ```sql
  SELECT bar, beer, price FROM Sells
  WHERE price = (SELECT MAX(price) FROM Sells);
  ```
- **Correlated:** References an attribute of the outer query's current tuple. Logically evaluated once per outer tuple; cannot be run standalone without substituting a test value.
  ```sql
  -- Highest price WITHIN EACH BAR
  SELECT bar, beer, price FROM Sells s
  WHERE price = (SELECT MAX(price) FROM Sells WHERE bar = s.bar);
  ```

### Subquery Operators & Edge Cases

| Operator | Semantics | Empty Subquery | NULL Trap |
| :--- | :--- | :--- | :--- |
| `x = (subquery)` | Scalar equality (must return ≤ 1 row; >1 row = runtime error) | Evaluates to `NULL` → `UNKNOWN` | `NULL` yields `UNKNOWN` |
| `x IN (subquery)` | `TRUE` iff `x` equals at least one returned value | `FALSE` | Safe if a match exists (`TRUE OR UNKNOWN = TRUE`) |
| `x NOT IN (subquery)` | Equivalent to `x <> v1 AND x <> v2 AND ...` | `TRUE` | **KILLER TRAP:** If subquery contains ANY `NULL`, `x <> NULL` is `UNKNOWN`, so `NOT IN` can NEVER return `TRUE` (0 rows!) |
| `EXISTS (subquery)` | `TRUE` iff subquery returns ≥ 1 row (column list doesn't matter) | `FALSE` | Immune to NULLs! |
| `x op ANY (subquery)` | Generalized `OR` (`= ANY` ≡ `IN`) | **`FALSE`** | `FALSE OR UNKNOWN = UNKNOWN` |
| `x op ALL (subquery)` | Generalized `AND` (`<> ALL` ≡ `NOT IN`) | **`TRUE`** (vacuous truth!) | Any `NULL` makes `ALL` never `TRUE`! |

### Relational Division ("FOR ALL" Quantification)

Find employees who completed a mission in **ALL** cities listed in `MISSION`:

```sql
-- Method 1: Double NOT EXISTS ("no city exists where e has no mission")
SELECT e.*
FROM EMP e
WHERE NOT EXISTS (
  SELECT 1 FROM MISSION cities
  WHERE NOT EXISTS (
    SELECT 1 FROM MISSION m
    WHERE m.EID = e.EID AND m.MLOC = cities.MLOC
  )
);

-- Method 2: Counting DISTINCT cities (assuming MLOC IS NOT NULL)
SELECT e.*
FROM EMP e
WHERE (SELECT COUNT(DISTINCT m.MLOC) FROM MISSION m WHERE m.EID = e.EID)
    = (SELECT COUNT(DISTINCT MLOC) FROM MISSION);
```
> **Exam Trap:** `COUNT(m.MLOC)` without `DISTINCT` fails if an employee did 2 missions in the same city!

---

## 5. Set Operators & Multiset (Bag) Semantics

- `SELECT-FROM-WHERE` uses **bag (multiset)** semantics by default (keeps duplicates for speed); use `SELECT DISTINCT` for set semantics.
- `UNION`, `INTERSECT`, `EXCEPT` use **set** semantics by default (eliminate duplicates); append `ALL` (`UNION ALL`, `INTERSECT ALL`, `EXCEPT ALL`) for bag semantics.
- **Bag Multiplicity Rules** (for element `t` appearing `nR` times in `R` and `nS` times in `S`):
  - **Bag Union (`R ∪ S`):** `nR + nS`
  - **Bag Intersection (`R ∩ S`):** `min(nR, nS)`
  - **Bag Difference (`R - S`):** `max(nR - nS, 0)`
  - **Failing Set Law on Bags:** Idempotence `S ∪ S = S` **fails** on bags (`{1} ∪ {1} = {1, 1}`), while commutativity `R ∪ S = S ∪ R` still holds.

---

## 6. Aggregation, `GROUP BY` & `HAVING`

- **Aggregation functions:** `COUNT(*)`, `COUNT(col)`, `COUNT(DISTINCT col)`, `SUM`, `AVG`, `MIN`, `MAX`.
- **NULLs in Aggregation:** Ignored by `SUM`, `AVG`, `MIN`, `MAX`, `COUNT(col)`. If all values are `NULL` (or empty set), `SUM/AVG/MIN/MAX` return **`NULL`**, whereas `COUNT` returns **`0`**.
- **NULLs in `GROUP BY`:** All rows with `NULL` in a grouping column are placed into **one distinct NULL group** (exception to `NULL = NULL` being `UNKNOWN`!).
- **Strict SQL (`ONLY_FULL_GROUP_BY`) Rule:** Every expression in `SELECT` and `HAVING` (outside subqueries) MUST be either:
  1. An attribute listed in `GROUP BY`, or
  2. Wrapped inside an aggregate function (`MIN`, `MAX`, `COUNT`, `SUM`, `AVG`).
- **`WHERE` vs `HAVING`:** `WHERE` filters individual rows **before** grouping (cannot contain aggregates); `HAVING` filters groups **after** grouping.

---

## 7. Classic & Extended Relational Algebra

| Symbol | Name | Definition / SQL Equivalent |
| :--- | :--- | :--- |
| `σ_C(R)` | Selection | Rows satisfying `C` (`WHERE C`); same schema as `R` |
| `π_L(R)` | Projection / Extended Projection | Columns or expressions `A+B->C` (`SELECT DISTINCT L`) |
| `ρ_S(A1..An)(R)` | Renaming | Renames relation and/or attributes |
| `R × S` | Cartesian Product | All pairs (`CROSS JOIN`) |
| `R ⋈_C S` | Theta-Join | Defined as `σ_C(R × S)` (`JOIN ... ON C`) |
| `R ⋈ S` | Natural Join | Equates common-named attributes, keeps one copy |
| `δ(R)` | Duplicate Elimination (Bag→Set) | `SELECT DISTINCT` |
| `τ_L(R)` | Sorting (produces a **list**, neither set nor bag!) | `ORDER BY L` |
| `γ_L(R)` | Grouping & Aggregation | `GROUP BY` + aggregates |

- **Operator Precedence (highest → lowest):** `[σ, π, ρ]` → `[×, ⋈]` → `∩` → `[∪, -]`.
- **Algebraic Optimization:** Pushing selections `σ` down below joins `⋈` drastically shrinks intermediate relation sizes.

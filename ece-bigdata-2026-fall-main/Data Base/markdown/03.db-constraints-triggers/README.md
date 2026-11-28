---
duration: 45 min
sourcePdf: C3/Constraints and Triggers.pdf
---

# Module 03: Constraints, Assertions & Triggers

> Based on Course 3 (*Constraints and Triggers*, Jeffrey D. Ullman) and Revision Sheet 03 (Constraints & Triggers + MySQL vs Standard SQL).

## 1. Taxonomy of Database Constraints

A **constraint** is a declarative rule enforced by the DBMS on valid database states. A **trigger** is an imperative **ECA (Event–Condition–Action)** rule fired when a specific modification event occurs.

| Kind | Scope | Checked When? | MySQL Support |
| :--- | :--- | :--- | :--- |
| `PRIMARY KEY` / `UNIQUE` | Single or multiple attributes of 1 table | `INSERT`, `UPDATE` | Native |
| `FOREIGN KEY` | Child `R` → Parent `S` | `INSERT`/`UPDATE` on `R`; `DELETE`/`UPDATE` on `S` | Native (InnoDB) |
| **Attribute-Based `CHECK`** | Single attribute | `INSERT` / `UPDATE` of that attribute | Enforced since MySQL 8.0.16 (no subqueries / non-deterministic funcs) |
| **Tuple-Based `CHECK`** | Multiple attributes of same row | `INSERT` / `UPDATE` on the table | Enforced since MySQL 8.0.16 (same limits) |
| **`CREATE ASSERTION`** | Entire database schema (multi-table / aggregates) | After any modification that could violate it | **Not supported natively** in MySQL (emulate via triggers) |

---

## 2. Foreign-Key Referential Integrity Policies

Given child `R(#B)` referencing parent `S(B)` (where `S.B` must be `PRIMARY KEY` or `UNIQUE`):

1. **Violations on child `R` (`INSERT` or `UPDATE` of `R.B` to a non-NULL value absent from `S.B`):**
   - **ALWAYS REJECTED!** Neither `CASCADE` nor `SET NULL` ever creates a missing parent row.
   - Deleting a row from child `R` NEVER violates the FK `R → S`.
2. **Violations on parent `S` (`DELETE` or `UPDATE` of `S.B` when referenced by `R`):**

| Policy | On `DELETE` of parent `S` | On `UPDATE` of parent key `S.B` |
| :--- | :--- | :--- |
| **Default (`RESTRICT` / `NO ACTION`)** | Rejects the deletion | Rejects the update |
| **`CASCADE`** | Deletes all referencing child rows in `R` | Updates `R.B` to the new value of `S.B` |
| **`SET NULL`** | Sets `R.B = NULL` in referencing rows | Sets `R.B = NULL` in referencing rows |

```sql
CREATE TABLE Sells (
  bar   CHAR(20),
  beer  CHAR(20),
  price REAL,
  FOREIGN KEY (beer) REFERENCES Beers(name)
    ON DELETE SET NULL
    ON UPDATE CASCADE
);
```

> **Exam Traps:**
> - `ON DELETE` and `ON UPDATE` policies are **independent**.
> - `ON DELETE SET NULL` **fails** if the child FK column is `NOT NULL` or part of the child's `PRIMARY KEY`!

---

## 3. Attribute-Based CHECK, Tuple-Based CHECK & Assertions

### Attribute-Based & Tuple-Based `CHECK`

```sql
-- Attribute-based CHECK
CREATE TABLE Sells (
  bar   CHAR(20),
  beer  CHAR(20) CHECK (beer IN (SELECT name FROM Beers)), -- SQL standard (disallowed in MySQL!)
  price REAL     CHECK (price <= 5.00)
);

-- Tuple-based CHECK (can reference multiple attributes of the same row)
CREATE TABLE Sells (
  bar   CHAR(20),
  beer  CHAR(20),
  price REAL,
  CHECK (bar = 'Joe''s Bar' OR price <= 5.00)
);
```

### Critical `CHECK` Exam Traps

1. **`CHECK` DOES NOT REJECT `NULL`!** Unlike `WHERE` (which keeps only `TRUE`), a `CHECK` constraint is violated **ONLY when it evaluates to `FALSE`**. Both `TRUE` and `UNKNOWN` **PASS**! Thus `price REAL CHECK (price > 0)` accepts `price = NULL` unless `NOT NULL` is also declared.
2. **Timing Trap:** `CHECK (beer IN (SELECT name FROM Beers))` is checked ONLY when inserting/updating `Sells` — it is **NOT** checked if a beer is later deleted from `Beers`! That is why a true `FOREIGN KEY` is stronger.
3. **MySQL Limitations:** MySQL forbids subqueries, cross-table references, and non-deterministic functions like `CURRENT_DATE` inside `CHECK` constraints — use `BEFORE INSERT` / `BEFORE UPDATE` triggers instead.

### Assertions (`CREATE ASSERTION`)

Database-level invariants that can use aggregates and multiple tables:

```sql
-- No bar may charge an average price > $5
CREATE ASSERTION NoRipoffBars CHECK (
  NOT EXISTS (
    SELECT bar FROM Sells
    GROUP BY bar
    HAVING AVG(price) > 5.00
  )
);

-- Never more bars than drinkers
CREATE ASSERTION FewBar CHECK (
  (SELECT COUNT(*) FROM Bars) <= (SELECT COUNT(*) FROM Drinkers)
);
```

- **Minimal Checking Analysis:** `FewBar` can be violated ONLY by `INSERT INTO Bars` or `DELETE FROM Drinkers` (NOT by `INSERT INTO Drinkers`, `DELETE FROM Bars`, or changes to `Beers`).
- **Average-Cap Trap (`AVG(SAL) <= 5000`):** Must check `INSERT`, `UPDATE` (both `OLD.DID` and `NEW.DID` when department changes!), **AND `DELETE`** — because deleting a low salary (e.g., removing `4000` from `{4000, 6000}`) **raises** the average (`5000 → 6000`)!

---

## 4. Triggers (ECA Rules)

Triggers let the developer explicitly specify **when** to check and **what** action to take:
- **Event:** `BEFORE | AFTER | INSTEAD OF` (views) + `INSERT | DELETE | UPDATE [OF attr]` on a table.
- **Granularity:** `FOR EACH ROW` (row-level: fires once per affected tuple) vs `FOR EACH STATEMENT` (statement-level: fires once per SQL statement, default in SQL standard; **MySQL supports row-level only**).
- **Transition References:**
  - `INSERT`: `NEW` only.
  - `DELETE`: `OLD` only.
  - `UPDATE`: both `OLD` (read-only) and `NEW` (modifiable in `BEFORE` triggers via `SET NEW.col = ...`).
- **Condition (`WHEN` in SQL standard / `IF` in MySQL body):** Boolean predicate evaluated before the action executes.
- **Action:** SQL modification statements (or `SIGNAL SQLSTATE '45000'` in MySQL to abort/reject).

### Standard SQL Trigger Syntax (Slides)

```sql
CREATE TRIGGER PriceTrig
AFTER UPDATE OF price ON Sells
REFERENCING OLD ROW AS ooo, NEW ROW AS nnn
FOR EACH ROW
WHEN (nnn.price > ooo.price + 1.00)
INSERT INTO RipoffBars VALUES (nnn.bar);
```

### MySQL Trigger Syntax (Labs)

```sql
DELIMITER $$
CREATE TRIGGER emp_validate_insert
BEFORE INSERT ON EMP
FOR EACH ROW
BEGIN
  IF NEW.SAL IS NULL OR NEW.SAL <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Positive salary required';
  END IF;
  IF NEW.HIRED > CURRENT_DATE THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Future hire date forbidden';
  END IF;
  SET NEW.ENAME = UPPER(NEW.ENAME);
END$$
DELIMITER ;
```

### Key Trigger Distinctions & Pitfalls

1. **`AFTER` does NOT mean "after `COMMIT`"** — it runs immediately after the row change inside the same transaction (and is rolled back if the transaction aborts).
2. **One event per trigger in MySQL:** Protecting an invariant requires separate `BEFORE INSERT` and `BEFORE UPDATE` (and sometimes `BEFORE DELETE`) triggers.
3. **NULL-safe change detection in MySQL:** Use `IF NOT (NEW.SAL <=> OLD.SAL)` instead of `NEW.SAL <> OLD.SAL` (because `NULL <> 5000` is `UNKNOWN`!).
4. **Native FK cascades in MySQL do NOT fire child triggers!** Never rely on an `AFTER DELETE` trigger on a child table to log rows deleted by an `ON DELETE CASCADE` from a parent table.

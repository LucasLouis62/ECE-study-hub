---
duration: 45 min
sourcePdf: Lab 3/lab3.pdf
---

# Lab 3: Emulating Keys, CHECK Constraints & MySQL Triggers

> Based on `Lab 3/lab3.pdf`, `Revision TP noté/P2.sql`, and Revision Sheet 03.

## 1. Exercise 1 — Emulating a Primary Key on `R(A, B)`

- **Dangerous statements:** `INSERT` (can introduce duplicate `A` or `A IS NULL`) and `UPDATE` (changing `A` to `NULL` or an existing value). `DELETE` can **never** violate a PK!
- **With `UNIQUE`:** `A INT NOT NULL UNIQUE`.
- **With Triggers:** `BEFORE INSERT` rejects `NEW.A IS NULL` or `EXISTS (SELECT 1 FROM R WHERE A = NEW.A)`. `BEFORE UPDATE` checks only when `NEW.A <> OLD.A` (or `NEW.A IS NULL`) so updating `B` doesn't false-positive on the current row!

---

## 2. Exercise 2 — Emulating a Foreign Key `R(A, #B) → S(B, C)`

| Table / Event | Always Rejected? | Emulation Action |
| :--- | :---: | :--- |
| `R`: `BEFORE INSERT` / `BEFORE UPDATE` | **YES** (for all 3 policies!) | If `NEW.B IS NOT NULL` and `NOT EXISTS (SELECT 1 FROM S WHERE B = NEW.B)` → `SIGNAL SQLSTATE '45000'` |
| `S`: `BEFORE/AFTER DELETE` | Depends on policy | **RESTRICT:** `SIGNAL` if child exists; **CASCADE:** `DELETE FROM R WHERE B = OLD.B`; **SET NULL:** `UPDATE R SET B = NULL WHERE B = OLD.B` |
| `S`: `BEFORE/AFTER UPDATE` (of `B`) | Depends on policy | **RESTRICT:** `SIGNAL` if child exists; **CASCADE:** `UPDATE R SET B = NEW.B WHERE B = OLD.B`; **SET NULL:** `UPDATE R SET B = NULL WHERE B = OLD.B` |

---

## 3. Exercises 3–6 — Business Rules on `EMP`

1. `SAL > 0` → `CHECK (SAL > 0)` + `NOT NULL` (or `BEFORE INSERT/UPDATE` trigger).
2. `HIRED <= CURRENT_DATE` → **Cannot use `CHECK` in MySQL** (`CURRENT_DATE` is non-deterministic!) → Must use `BEFORE INSERT` and `BEFORE UPDATE` triggers.
3. `ENAME` uppercase & non-empty → Validation (`CAST(NEW.ENAME AS BINARY) <> CAST(UPPER(NEW.ENAME) AS BINARY)`) vs Normalization (`SET NEW.ENAME = UPPER(NEW.ENAME)` in Ex 6).
4. `SAL < 7500` except top-level managers (`MGR IS NULL`) → Tuple-level `CHECK (MGR IS NULL OR SAL < 7500)`.
5. Per-department `AVG(SAL) <= 5000` → Must protect **INSERT**, **UPDATE** (checking **both** `OLD.DID` and `NEW.DID` if an employee transfers!), AND **DELETE** (removing a low salary like `4000` from `{4000, 6000}` raises the average to `6000`!).
   - Future-state check formula: `N' = 0 OR T' <= 5000 * N'`.

---

## 4. Exercise 7 — Salary History Audit Triggers (`SALHIST`)

> **Design rule:** Do **NOT** put `ON DELETE CASCADE` on `SALHIST(EID)` referencing `EMP(EID)`, otherwise deleting an employee wipes their entire salary history! And allow `SAL` to be `NULL` (to log employee departure).

```sql
CREATE TABLE SALHIST (
  EID   INT NOT NULL,
  UDATE DATETIME(6) NOT NULL,
  SAL   DECIMAL(8,2)
);

-- 1. Employee hired
CREATE TRIGGER salary_hired
AFTER INSERT ON EMP FOR EACH ROW
INSERT INTO SALHIST (EID, UDATE, SAL)
VALUES (NEW.EID, NEW.HIRED, NEW.SAL);

-- 2. Salary changed (uses NULL-safe <=> operator!)
DELIMITER $$
CREATE TRIGGER salary_changed
AFTER UPDATE ON EMP FOR EACH ROW
BEGIN
  IF NOT (NEW.SAL <=> OLD.SAL) THEN
    INSERT INTO SALHIST (EID, UDATE, SAL)
    VALUES (NEW.EID, CURRENT_TIMESTAMP(6), NEW.SAL);
  END IF;
END$$
DELIMITER ;

-- 3. Employee left (recorded with SAL = NULL)
CREATE TRIGGER salary_left
AFTER DELETE ON EMP FOR EACH ROW
INSERT INTO SALHIST (EID, UDATE, SAL)
VALUES (OLD.EID, CURRENT_TIMESTAMP(6), NULL);
```

---
duration: 40 min
sourcePdf: C6/plsql.pdf
---

# Module 06: Oracle PL/SQL — Triggers, Blocks, `%TYPE` & Cursors

> Based on Course 6 (`plsql.pdf` — *PL/SQL: Oracle's Version of Triggers and PSM*) and Lab 6 (`Lab-PLSQL.pdf`).

## 1. PL/SQL Overview & Anonymous Blocks

**PL/SQL** is Oracle's procedural extension of SQL (its dialect of SQL/PSM + triggers). Unlike pure SQL/PSM, PL/SQL can also execute **anonymous blocks** directly from `sqlplus` / Oracle Live SQL:

```sql
DECLARE                  -- Optional if no local variables
  v_msg VARCHAR2(50);
BEGIN
  v_msg := 'Hello Oracle!';
  DBMS_OUTPUT.PUT_LINE(v_msg);
END;
/                        -- Forward slash '/' installs or runs the PL/SQL block!
```

---

## 2. Oracle Triggers vs SQL Standard Triggers

### Four Major Differences

1. **Order of elements:** `CREATE [OR REPLACE] TRIGGER` → Event (`AFTER INSERT ...`) → `FOR EACH ROW` → Condition → Action (PL/SQL block) → trailing `/`.
2. **Action is a PL/SQL block** (`DECLARE ... BEGIN ... END; /`).
3. **Automatic `NEW` / `OLD` references:** No `REFERENCING` clause needed! Oracle automatically provides `NEW` and `OLD` (and `newtable`/`oldtable` for statement-level).
   - **Colon rule (Exam Favorite!):** Prefix with a colon (`:NEW.beer`, `:OLD.price`) **inside the PL/SQL action body**, but **NOT** inside a `WHEN` condition!
4. **Strict Mutating-Table / FK-Chain Limitation:** To guarantee triggers cannot fire an infinite chain (e.g., `INSERT ON R` inserting `i + 1` into `R` forever), Oracle **forbids** a trigger on relation `R` from modifying:
   - `R` itself, **AND**
   - **Any relation linked to `R` by a chain of foreign-key constraints!** (Example: if `R.a → S.b` and `T.c → S.b`, a trigger on `R` may modify neither `S` nor `T`!)

### Oracle Trigger Examples

```sql
CREATE OR REPLACE TRIGGER BeerTrig
AFTER INSERT ON Sells
FOR EACH ROW
DECLARE
  v_count NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM Beers
  WHERE name = :NEW.beer;

  IF v_count = 0 THEN
    INSERT INTO Beers(name) VALUES (:NEW.beer);
  END IF;
END;
/

CREATE OR REPLACE TRIGGER PriceTrig
AFTER UPDATE OF price ON Sells
FOR EACH ROW
BEGIN
  IF :NEW.price > :OLD.price + 1.00 THEN
    INSERT INTO RipoffBars(bar) VALUES (:NEW.bar);
  END IF;
END;
/
```

---

## 3. SQL/PSM (MySQL) vs Oracle PL/SQL Side-by-Side

| Feature | SQL/PSM (Standard / MySQL) | Oracle PL/SQL |
| :--- | :--- | :--- |
| Parameter order | **`mode name type`** (`IN b CHAR(20)`) | **`name mode type`** (`b IN Sells.beer%TYPE`) |
| Bidirectional mode | `INOUT` | **`IN OUT`** (two words!) |
| Procedure header keyword | *(none)* before body | **`AS`** (or `IS`) after parameter list |
| Local declarations | `DECLARE x INT;` inside `BEGIN ... END` | `x NUMBER;` between `AS` and `BEGIN` (no `DECLARE` keyword!) |
| Variable assignment | `SET x = y;` | **`x := y;`** (no `SET`; `:=` operator; note `UPDATE ... SET` still uses `SET`!) |
| Branching keyword | **`ELSEIF`** | **`ELSIF`** |
| Anchored types | Not available | **`R.x%TYPE`** (column type) & **`R%ROWTYPE`** (tuple/cursor row type) |
| Numeric type | `INT`, `REAL`, `DECIMAL(n,p)` | **`NUMBER`** (covers both int and real) |
| Cursor declaration | `DECLARE c CURSOR FOR <query>;` | **`CURSOR c IS <query>;`** |
| Cursor exit | `IF NotFound THEN LEAVE loop1; END IF;` (via `SQLSTATE '02000'`) | **`EXIT WHEN c%NOTFOUND;`** |
| Invoking procedure | `CALL proc(args);` | `EXEC proc(args);` or `BEGIN proc(args); END; /` |
| Statement terminator | `DELIMITER //` ... `END //` | Trailing **`/`** on its own line |
| Print output | `SELECT 'msg';` | `DBMS_OUTPUT.PUT_LINE('msg');` (`SET SERVEROUTPUT ON;`) |

---

## 4. PL/SQL Procedures, `%TYPE`, `%ROWTYPE` & Cursors

### Procedure with `%TYPE`

```sql
CREATE OR REPLACE PROCEDURE JoeMenu (
  b IN Sells.beer%TYPE,
  p IN Sells.price%TYPE
) AS
BEGIN
  INSERT INTO Sells VALUES ('Joe''s Bar', b, p);
END;
/
```

### Cursor Loop Using Scalar Variables vs `%ROWTYPE`

```sql
-- Using cursor-anchored tuple variable bp (c%ROWTYPE)
CREATE OR REPLACE PROCEDURE JoeGouge AS
  CURSOR c IS
    SELECT beer, price FROM Sells WHERE bar = 'Joe''s Bar';
  bp c%ROWTYPE;
BEGIN
  OPEN c;
  LOOP
    FETCH c INTO bp;
    EXIT WHEN c%NOTFOUND;
    IF bp.price < 3.00 THEN
      UPDATE Sells SET price = bp.price + 1.00
      WHERE bar = 'Joe''s Bar' AND beer = bp.beer;
    END IF;
  END LOOP;
  CLOSE c;
END;
/
```

- `x R%ROWTYPE` works when `R` is **either a base table OR a cursor**.
- Components of a `%ROWTYPE` record are accessed with dot notation (`bp.beer`, `bp.price`).
- Note the classic syntax distinction inside `JoeGouge`: variable assignment uses `:=`, whereas SQL `UPDATE Sells SET price = ...` still uses SQL's `SET` and `=`!

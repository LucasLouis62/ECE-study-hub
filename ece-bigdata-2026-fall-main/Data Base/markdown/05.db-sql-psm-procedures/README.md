---
duration: 40 min
sourcePdf: C5/psm-1.pdf
---

# Module 05: SQL/PSM — Stored Procedures, Functions & Cursors

> Based on Course 5 (`psm-1.pdf` — *SQL/PSM: Persistent Stored Modules*), `Q - C5.txt`, and Lab 5 (MySQL implementation).

## 1. What Is SQL/PSM?

**SQL/PSM (Persistent, Stored Modules)** extends SQL so procedures and functions are stored directly as **database schema elements**, blending standard SQL with procedural control flow (`IF`, `CASE`, `LOOP`, `WHILE`, `REPEAT`, variables, cursors).

### Procedures vs Functions

| Feature | Stored Procedure | Stored Function |
| :--- | :--- | :--- |
| Declaration | `CREATE PROCEDURE name (params) ...` | `CREATE FUNCTION name (params) RETURNS type ...` |
| Invocation | `CALL proc_name(args);` | Directly inside SQL expressions: `SELECT fn(col) FROM ...` |
| Parameters | `IN`, `OUT`, `INOUT` (`mode name type`) | Input parameters (`IN`); returns a single scalar value |
| `RETURN` semantics | Not used to return a value (use `OUT`/`INOUT`) | **PSM Standard trap:** `RETURN expr` sets the return value but does **NOT** immediately terminate execution (unlike C/MySQL)! |

### Parameter Modes (Triple: `mode name type`)

- **`IN`** (default): Procedure reads the caller's value; does not pass changes back.
- **`OUT`**: Procedure writes/assigns the value; does not read any incoming value.
- **`INOUT`**: Procedure both reads the incoming value and passes modifications back.

```sql
CREATE PROCEDURE JoeMenu (
  IN b CHAR(20),
  IN p REAL
)
INSERT INTO Sells VALUES ('Joe''s Bar', b, p);

CALL JoeMenu('Moosedrool', 5.00);
```

---

## 2. Variables, Assignments, Branching & Loops

### Local Variables & Assignment

```sql
DECLARE cust INTEGER;
SET cust = (SELECT COUNT(*) FROM Frequents WHERE bar = b);
```

### `IF / ELSEIF / ELSE` (and `CASE`)

```sql
CREATE FUNCTION Rate (IN b CHAR(20)) RETURNS CHAR(10)
  DECLARE cust INTEGER;
BEGIN
  SET cust = (SELECT COUNT(*) FROM Frequents WHERE bar = b);
  IF cust < 100 THEN RETURN 'unpopular';
  ELSEIF cust < 200 THEN RETURN 'average';
  ELSE RETURN 'popular';
  END IF;
END;
```
*(Remember: SQL/PSM spells it **`ELSEIF`**, whereas Oracle PL/SQL spells it **`ELSIF`**!)*

### Three Loop Constructs

```sql
-- 1. General labeled LOOP with LEAVE
loop1: LOOP
  ...
  IF done THEN LEAVE loop1; END IF;
END LOOP;

-- 2. Pre-test WHILE loop
WHILE <condition> DO
  <statements>
END WHILE;

-- 3. Post-test REPEAT loop (executes at least once; stops when condition is TRUE)
REPEAT
  <statements>
UNTIL <condition>
END REPEAT;
```

---

## 3. Executing Queries Inside PSM

General standalone `SELECT ... FROM ... WHERE ...` queries are **not permitted** directly in standard SQL/PSM because procedural code needs variables to store the returned data. There are **3 valid mechanisms**:

1. **Scalar Subquery Assignment:**
   ```sql
   SET p = (SELECT price FROM Sells WHERE bar = 'Joe''s Bar' AND beer = 'Bud');
   ```
2. **Single-Row `SELECT ... INTO`:**
   ```sql
   SELECT price INTO p FROM Sells WHERE bar = 'Joe''s Bar' AND beer = 'Bud';
   ```
3. **Cursors** (for multi-row query results).

---

## 4. Cursors & `SQLSTATE` Loop Termination

A **cursor** is an iterator/pointer ranging over every tuple of a query result.

### Standard SQL/PSM Cursor Pattern

1. `DECLARE c CURSOR FOR <query>;`
2. `DECLARE NotFound CONDITION FOR SQLSTATE '02000';`
   - `SQLSTATE` is a 5-character status code returned by every SQL operation:
     - `'00000'` = Everything OK
     - `'02000'` = **No tuple found** (end of cursor)
     - `'45000'` = User-defined exception (`SIGNAL SQLSTATE '45000'`)
3. `OPEN c;` — evaluates the query and points before/at the first tuple.
4. `FETCH [FROM] c INTO x1, x2, ...;` — copies current row into variables and advances cursor.
5. Check `NotFound` **immediately after `FETCH`** and `LEAVE` the loop before processing!
6. `CLOSE c;` — releases cursor resources.

```sql
CREATE PROCEDURE JoeGouge()
  DECLARE theBeer CHAR(20);
  DECLARE thePrice REAL;
  DECLARE NotFound CONDITION FOR SQLSTATE '02000';
  DECLARE c CURSOR FOR
    (SELECT beer, price FROM Sells WHERE bar = 'Joe''s Bar');
BEGIN
  OPEN c;
  menuLoop: LOOP
    FETCH c INTO theBeer, thePrice;
    IF NotFound THEN LEAVE menuLoop; END IF;
    IF thePrice < 3.00 THEN
      UPDATE Sells SET price = thePrice + 1.00
      WHERE bar = 'Joe''s Bar' AND beer = theBeer;
    END IF;
  END LOOP;
  CLOSE c;
END;
```

### MySQL Practical Differences (Lab 5)

- Use `DELIMITER //` ... `END //` ... `DELIMITER ;` so internal semicolons don't end `CREATE PROCEDURE`.
- MySQL enforces **strict declaration ordering** inside `BEGIN ... END`:
  1. Local variables (`DECLARE v_x INT DEFAULT 0;`)
  2. Cursors (`DECLARE cur CURSOR FOR SELECT ...;`)
  3. Handlers (`DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_finished = 1;`)
- In MySQL, you can also attach custom error handlers (`DECLARE CONTINUE HANDLER FOR SQLSTATE '45000' BEGIN ... END;`) triggered by `SIGNAL SQLSTATE '45000'`.
- Stored functions in MySQL require a characteristic clause like `READS SQL DATA` or `DETERMINISTIC` when binary logging is enabled.

---
duration: 45 min
sourcePdf: C4/Transactions.pdf
---

# Module 04: Transactions, Isolation Levels, Deadlocks & JDBC

> Based on Course 4 (`Transactions.pdf`, `Isolation level.pdf`, Jeffrey D. Ullman / Jean-Michel Busca) and Lab 4 / Revision TP noté Part 3.

## 1. Why Transactions? ACID Properties

Databases face two fundamental hazards: **system/client crashes** (e.g., crashing halfway through a bank transfer `bal - 100` / `bal + 100`) and **concurrent user interference** (e.g., two ATMs deducting $100 simultaneously, or reading inconsistent intermediate states).

A **transaction** groups SQL queries and/or modifications into a single logical unit with **ACID** properties:

| Property | Meaning | Responsibility / Primary Threat Solved |
| :--- | :--- | :--- |
| **Atomicity (A)** | All-or-nothing execution | DBMS — protects against **crashes / mid-flight failures** |
| **Consistency (C)** | Transitions DB from one valid state to another | **Programmer** (e.g., debit & credit equal amounts) + DBMS constraints |
| **Isolation (I)** | Concurrent transactions appear to execute serially (one at a time) | DBMS — protects against **concurrent access interference** |
| **Durability (D)** | Committed changes permanently survive crashes | DBMS — write-ahead logging / persistent storage |

---

## 2. Transaction Control Language (TCL) & Autocommit

```sql
SET autocommit = 0;       -- Disable per-statement auto-commit (on by default!)
START TRANSACTION;        -- Begin explicit transaction
  UPDATE Accounts SET bal = bal - 100 WHERE id = 123;
  UPDATE Accounts SET bal = bal + 100 WHERE id = 456;
COMMIT;                   -- Make changes permanent and visible to others
-- or:
ROLLBACK;                 -- Abort and undo all tentative changes
```

### Implicit Lifecycle Rules (Exam Favorite!)

- **Implicit Start:** First SQL statement after opening a connection or after the previous transaction ended (`COMMIT`/`ROLLBACK`).
- **Implicit Commit:** Triggered automatically when you issue a **DDL statement** (`CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`) OR start a new `START TRANSACTION` while one is active!
- **Implicit Rollback:** Triggered automatically when a severe error occurs (constraint violation, division by zero, deadlock) OR when the **client connection closes abruptly** without committing.
- **Autocommit Mode (`autocommit = 1` by default):** Every single SQL statement is automatically wrapped in its own transaction and committed immediately.
- **MySQL Storage Engine Requirement:** Tables MUST use **`ENGINE=InnoDB`** (MyISAM does not support transactions or foreign keys).

---

## 3. Classic Bad Interleaving (Sally & Joe)

Suppose Joe's Bar sells `Bud ($2.50)` and `Miller ($3.00)`.
- **Sally** runs `(max) SELECT MAX(price)` then `(min) SELECT MIN(price)`.
- **Joe** runs `(del) DELETE FROM Sells WHERE bar='Joe''s Bar'` then `(ins) INSERT ... ('Heineken', 3.50)`.

If statements interleave as `(max) → (del) → (ins) → (min)`:
- `(max)` sees `{2.50, 3.00}` → returns **`3.00`**.
- `(min)` sees `{3.50}` → returns **`3.50`**.
- **Result:** Sally observes **`MAX (3.00) < MIN (3.50)`**!
- Furthermore, if Joe later runs `ROLLBACK` after Sally read `3.50`, Sally read a value that **never existed** in the database (a **dirty read**).

---

## 4. SQL Read Phenomena & The 4 Isolation Levels

DBMSs implement concurrency control either **pessimistically** (locks — most common) or **optimistically** (timestamps/MVCC). Full `SERIALIZABLE` isolation maximizes safety at the expense of throughput, so SQL lets each transaction trade isolation for concurrency:

```sql
SET TRANSACTION ISOLATION LEVEL <level>;
-- MUST be executed BEFORE the first statement of the transaction!
-- Cannot be changed mid-transaction.
```

### The 3 SQL Read Phenomena

1. **Dirty Read:** Transaction T2 reads uncommitted modifications written by T1 (which may later `ROLLBACK`).
2. **Non-Repeatable (Fuzzy) Read:** T1 reads the same row twice and gets **different attribute values** because T2 updated and committed that row in between.
3. **Phantom Read:** T1 runs the same range query (`WHERE Balance > 1000`) twice and gets a **different set/count of rows** because T2 inserted (or deleted) and committed matching rows in between.

### SQL Standard Isolation Matrix

| Isolation Level | Dirty Reads | Non-Repeatable (Fuzzy) Reads | Phantom Reads |
| :--- | :---: | :---: | :---: |
| **`READ UNCOMMITTED`** | Possible | Possible | Possible |
| **`READ COMMITTED`** | Not possible | Possible | Possible |
| **`REPEATABLE READ`** *(MySQL InnoDB default)* | Not possible | Not possible | Possible *(SQL std)* |
| **`SERIALIZABLE`** *(Full ACID)* | Not possible | Not possible | Not possible |

### Crucial Exam Nuances

- **Isolation Level is a PERSONAL Choice:** Setting `SERIALIZABLE` on T1 governs **what T1 sees**, NOT what T2 sees! If Joe runs `SERIALIZABLE` while Sally runs `READ UNCOMMITTED`, Sally can still see Joe's uncommitted writes.
- **`SERIALIZABLE` is stronger than merely forbidding the 3 read phenomena:** It guarantees the overall concurrent schedule is equivalent to some **serial (one-at-a-time)** execution (preventing write skew / lost update anomalies too).
- **Sally under `REPEATABLE READ` with `(max)(del)(ins)(min)`:** `(max)` sees `{2.50, 3.00}`; `(min)` is guaranteed to still see `2.50` and `3.00` (cannot lose previously read rows), though under the SQL standard it *may* also see the newly inserted phantom `3.50`.

---

## 5. Deadlocks & Prevention (Revision TP noté P3)

A **deadlock** occurs when two transactions hold locks each other needs in a cycle:
- `T1` locks Product 1 (`UPDATE products SET price=10 WHERE pid=1`).
- `T2` locks Product 2 (`UPDATE products SET price=20 WHERE pid=2`).
- `T1` requests Product 2 (waits for `T2`).
- `T2` requests Product 1 (waits for `T1`) → **Cycle!** MySQL detects it immediately and aborts one victim transaction with **Error 1213 (`Deadlock found when trying to get lock`)**.
- **Prevention:** Acquire locks in a **strict global order** across all transactions (e.g., always lock `pid=1` before `pid=2`).

---

## 6. Transaction Control in JDBC

In Java JDBC, you must **NEVER** execute TCL commands (`START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SET TRANSACTION ISOLATION LEVEL`) through `Statement.execute()` or `executeUpdate()`! Use the `Connection` API instead:

| SQL TCL Command | Required JDBC API Call |
| :--- | :--- |
| `SET autocommit = 0` | `conn.setAutoCommit(false);` |
| `START TRANSACTION` | **Implicit** once `autocommit` is `false` |
| `SET TRANSACTION ISOLATION LEVEL ...` | `conn.setTransactionIsolation(Connection.TRANSACTION_SERIALIZABLE);` |
| `COMMIT` | `conn.commit();` |
| `ROLLBACK` | `conn.rollback();` (MUST be called in `catch (SQLException e)`!) |

```java
conn.setAutoCommit(false);
try {
    // execute SQL statements
    conn.commit();
} catch (SQLException e) {
    conn.rollback(); // Mandatory so the aborted transaction releases locks!
    throw e;
}
```

---
duration: 35 min
sourcePdf: Lab 4/Transaction-Lab.pdf
---

# Lab 4 & Graded Exam Prep: Transactions, Isolation Levels & Deadlocks

> Based on `Lab 4/Transaction-Lab.pdf` and `Revision TP noté/P3-T1.sql` + `P3-T2.sql`.

## 1. Setup & Commit / Rollback / Crash Behavior

1. Disable autocommit (`SET autocommit = 0;`) and verify tables use `ENGINE=InnoDB`.
2. **Task 1 (`COMMIT` vs `ROLLBACK`):** Inside an active transaction, an inserted department is visible to **your own session**, invisible to other sessions (under default `REPEATABLE READ`), undone by `ROLLBACK`, and persisted permanently by `COMMIT`.
3. **Task 2 (Client Crash / Abrupt Termination):** Closing the connection or killing MySQL Workbench via Task Manager before `COMMIT` causes the DBMS to perform an **implicit `ROLLBACK`** (Atomicity guarantees uncommitted work vanishes cleanly).

---

## 2. Experimenting with Isolation Levels (2 Connections)

Check MySQL's default isolation level:
```sql
SHOW VARIABLES LIKE '%isolation%';
-- Default in MySQL InnoDB: REPEATABLE-READ
```

### Reproducing & Fixing a Dirty Read (`Revision TP noté/P3-T1.sql`)

```sql
-- Session 1 (Writer)                         -- Session 2 (Reader)
SET SESSION TRANSACTION ISOLATION LEVEL       SET SESSION TRANSACTION ISOLATION LEVEL
  READ UNCOMMITTED;                             READ UNCOMMITTED;
START TRANSACTION;                            START TRANSACTION;
UPDATE products SET price = 999 WHERE pid=1;
                                              SELECT price FROM products WHERE pid=1;
                                              -- Sees 999.00 (DIRTY READ!)
ROLLBACK;
                                              SELECT price FROM products WHERE pid=1;
                                              -- Now sees 5.00!
```

- **Which transaction must change its isolation level to stop the Dirty Read?** **Session 2 (the reader)**! Changing Session 2 to `READ COMMITTED` forces it to read only committed data (`5.00`), regardless of Session 1's isolation level.
- **Task 5 (`SERIALIZABLE`):** Under `SERIALIZABLE`, InnoDB converts plain `SELECT` statements into locking reads (`SELECT ... LOCK IN SHARE MODE`), causing Session 2 to **block/wait** until Session 1 commits or rolls back (maximum isolation, lowest concurrency).

---

## 3. Simulating & Preventing a Deadlock (`Revision TP noté/P3-T2.sql`)

```sql
-- DEADLOCK SCENARIO (opposite lock acquisition order)
-- Session 1:                                 -- Session 2:
START TRANSACTION;                            START TRANSACTION;
UPDATE products SET price = 10 WHERE pid = 1;
                                              UPDATE products SET price = 20 WHERE pid = 2;
UPDATE products SET price = 15 WHERE pid = 2; -- Waits for Session 2!
                                              UPDATE products SET price = 25 WHERE pid = 1;
                                              -- ERROR 1213: Deadlock found!
```

**Fix (Global Lock Ordering):** Both sessions ALWAYS update `pid = 1` first, then `pid = 2`. Session 2 waits cleanly for Session 1 to `COMMIT`, then proceeds without any cycle.

---

## 4. JDBC Transaction Checklist (Task 6)

```java
System.out.println("Default autocommit: " + conn.getAutoCommit());
System.out.println("Default isolation : " + conn.getTransactionIsolation());
conn.setAutoCommit(false);
try {
    // SQL operations...
    conn.commit();
} catch (SQLException e) {
    conn.rollback();
    throw e;
}
```

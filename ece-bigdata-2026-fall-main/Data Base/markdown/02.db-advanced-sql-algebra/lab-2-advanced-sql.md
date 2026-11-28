---
duration: 60 min
sourcePdf: Lab 2/advancedSqlQueries.lab.pdf
---

# Lab 2 & Graded Exam Prep: Advanced SQL Queries (`company.sql` & `orders`)

> Based on `Lab 2/advancedSqlQueries.lab.pdf`, `Lab 2/company.sql`, and `Revision TP noté/P1_Q1..Q5.sql`.

## 1. The `Company` Database Schema & Data Traps

```sql
DEPT(DID, DNAME, DLOC)
EMP(EID, ENAME, JOB, #MGR, HIRED, SAL, COMM, #DID) -- MGR -> EMP(EID), DID -> DEPT(DID)
MISSION(MID, #EID, CNAME, MLOC, ENDD)              -- EID -> EMP(EID)
```

> **Hidden Traps Planted by the Professor in `company.sql`:**
> 1. **Two employees named `'SMITH'`** (`EID=8000` MANAGER in dept 10, `EID=7369` CLERK in dept 20) → Always `GROUP BY e.EID, e.ENAME`, never `ENAME` alone!
> 2. **Empty department:** `DEPT 40 (OPERATIONS, BOSTON)` has **0 employees** → Crucial for `LEFT JOIN` and `"no employee < 1000"` vs `"only employees < 1000"`.
> 3. **`KING` (`EID=7839`)** has `MGR = NULL` AND `DID = NULL` → Killer trap for `EID NOT IN (SELECT MGR FROM EMP)` (returns 0 rows because `NULL` is in `MGR`!).
> 4. **`TURNER` (`EID=7844`)** has `COMM = 0.00` (specified, NOT NULL!), while most employees have `COMM = NULL`.
> 5. **`BLAKE` (`EID=7698`)** did **2 missions in `CHICAGO`** (`MID=212, 216`) → Trap for `COUNT(MLOC)` vs `COUNT(DISTINCT MLOC)`!

---

## 2. Part 1 — NULL Values & Three-Valued Logic

```sql
-- 1.1 Commission specified (includes 0.0)
SELECT * FROM EMP WHERE COMM IS NOT NULL;

-- 1.2 & 1.3 Count specified vs missing commissions (2 methods)
SELECT COUNT(COMM) AS specified, COUNT(*) - COUNT(COMM) AS missing FROM EMP;

-- 1.4 & 1.5 Average commission ignoring NULLs vs counting NULL as 0.0
SELECT MIN(COMM), AVG(COMM) AS avg_known, MAX(COMM),
       AVG(COALESCE(COMM, 0)) AS avg_all
FROM EMP;

-- 1.7 Total salary (SAL + COMM gives NULL when COMM is NULL!)
SELECT ENAME, SAL + COALESCE(COMM, 0) AS total_salary FROM EMP;

-- 1.9 & 1.10 Commission strictly less than 25% of SAL
SELECT * FROM EMP WHERE COMM < 0.25 * SAL;               -- NULLs excluded
SELECT * FROM EMP WHERE COALESCE(COMM, 0) < 0.25 * SAL;  -- NULLs counted as 0.0
```

---

## 3. Part 2 — SQL92 Joins (Including Self-Joins & Anti-Joins)

```sql
-- 2.6 Employees hired BEFORE their manager
SELECT e.ENAME, e.HIRED, m.HIRED AS mgr_hired
FROM EMP e JOIN EMP m ON m.EID = e.MGR
WHERE e.HIRED < m.HIRED;

-- 2.8 Departments with NO employees (SQL92 Anti-Join)
SELECT d.*
FROM DEPT d LEFT JOIN EMP e ON e.DID = d.DID
WHERE e.EID IS NULL;

-- 2.9 Highest-paid employee(s) using ONLY SQL92 Joins (no MAX!)
SELECT e.ENAME
FROM EMP e LEFT JOIN EMP higher ON higher.SAL > e.SAL
WHERE higher.EID IS NULL AND e.SAL IS NOT NULL;

-- 2.10 Employees hired before ALL Accounting employees (SQL92 Anti-Join)
SELECT e.ENAME
FROM EMP e
LEFT JOIN (
  SELECT a.HIRED FROM EMP a JOIN DEPT d ON d.DID = a.DID
  WHERE d.DNAME = 'ACCOUNTING'
) acc ON e.HIRED >= acc.HIRED
WHERE acc.HIRED IS NULL;
```

---

## 4. Part 3 — Subqueries (Standalone, Correlated & Relational Division)

```sql
-- 3.1 Highest salary (2 methods: Standalone scalar vs Standalone ALL)
SELECT * FROM EMP WHERE SAL = (SELECT MAX(SAL) FROM EMP);
SELECT * FROM EMP WHERE SAL >= ALL (SELECT SAL FROM EMP);

-- 3.2 Earn less than ALL managers (watch out: MGR column has NULL!)
-- Method 1 (Standalone ALL):
SELECT * FROM EMP
WHERE SAL < ALL (
  SELECT SAL FROM EMP WHERE EID IN (SELECT MGR FROM EMP WHERE MGR IS NOT NULL)
);
-- Method 2 (Standalone MIN):
SELECT * FROM EMP
WHERE SAL < (
  SELECT MIN(SAL) FROM EMP WHERE EID IN (SELECT MGR FROM EMP WHERE MGR IS NOT NULL)
);

-- 3.5 Departments without any employee (3 methods)
-- (a) Correlated NOT EXISTS:
SELECT d.* FROM DEPT d WHERE NOT EXISTS (SELECT 1 FROM EMP e WHERE e.DID = d.DID);
-- (b) Standalone NOT IN (MUST filter WHERE DID IS NOT NULL because KING has DID=NULL!!):
SELECT d.* FROM DEPT d WHERE d.DID NOT IN (SELECT DID FROM EMP WHERE DID IS NOT NULL);
-- (c) Standalone <> ALL (same NULL filter required!):
SELECT d.* FROM DEPT d WHERE d.DID <> ALL (SELECT DID FROM EMP WHERE DID IS NOT NULL);

-- 3.10 Employees who did a mission in ALL cities listed in MISSION (2 methods)
-- Method 1: Correlated Double NOT EXISTS (Relational Division)
SELECT e.* FROM EMP e
WHERE NOT EXISTS (
  SELECT 1 FROM MISSION cities
  WHERE NOT EXISTS (
    SELECT 1 FROM MISSION m WHERE m.EID = e.EID AND m.MLOC = cities.MLOC
  )
);
-- Method 2: Correlated COUNT(DISTINCT)
SELECT e.* FROM EMP e
WHERE (SELECT COUNT(DISTINCT m.MLOC) FROM MISSION m WHERE m.EID = e.EID)
    = (SELECT COUNT(DISTINCT MLOC) FROM MISSION);
```

---

## 5. Part 4 & 5 — Grouping (`ONLY_FULL_GROUP_BY`) & Killer Miscellaneous Queries

```sql
SET SESSION sql_mode = 'ONLY_FULL_GROUP_BY';

-- 4.3 EVERY employee (including 0 missions) — COUNT(m.MID), NOT COUNT(*)!
SELECT e.EID, e.ENAME, COUNT(m.MID) AS mission_count
FROM EMP e LEFT JOIN MISSION m ON m.EID = e.EID
GROUP BY e.EID, e.ENAME;

-- 4.7 & 4.8 Department(s) with the HIGHEST average salary (keeps ties!)
SELECT d.DID, d.DNAME, AVG(e.SAL) AS avg_sal
FROM DEPT d JOIN EMP e ON e.DID = d.DID
GROUP BY d.DID, d.DNAME
HAVING AVG(e.SAL) >= ALL (SELECT AVG(SAL) FROM EMP WHERE DID IS NOT NULL GROUP BY DID);

-- 4.9 Departments with >= 5 employees AND no salary < 900 (DO NOT filter SAL in WHERE!)
SELECT d.DNAME
FROM DEPT d JOIN EMP e ON e.DID = d.DID
GROUP BY d.DID, d.DNAME
HAVING COUNT(e.EID) >= 5 AND MIN(e.SAL) >= 900;

-- 5.1 vs 5.3 vs 5.4 — THE 4-WAY QUANTIFICATION TRAP!
-- 5.1 Departments with NO employee earning < 1000 (includes empty dept OPERATIONS!)
SELECT d.* FROM DEPT d
WHERE NOT EXISTS (SELECT 1 FROM EMP e WHERE e.DID = d.DID AND e.SAL < 1000);

-- 5.3 Departments with ONLY employees earning < 1000 (every emp in dept has SAL < 1000)
SELECT d.* FROM DEPT d
WHERE EXISTS (SELECT 1 FROM EMP e WHERE e.DID = d.DID)
  AND NOT EXISTS (SELECT 1 FROM EMP e WHERE e.DID = d.DID AND e.SAL >= 1000);

-- 5.4 Departments with ALL OF the company's employees earning < 1000 (inverse inclusion!)
SELECT d.* FROM DEPT d
WHERE NOT EXISTS (
  SELECT 1 FROM EMP e WHERE e.SAL < 1000 AND (e.DID IS NULL OR e.DID <> d.DID)
);

-- 5.7 Every (Department × Job) combination including 0-count cells!
SELECT d.DNAME, j.JOB, COUNT(e.EID) AS emp_count
FROM DEPT d
CROSS JOIN (SELECT DISTINCT JOB FROM EMP) j
LEFT JOIN EMP e ON e.DID = d.DID AND e.JOB = j.JOB
GROUP BY d.DID, d.DNAME, j.JOB;
```

---

## 6. Graded Lab Review (`Revision TP noté` — `customers / orders / products`)

```sql
-- Q3: Difference between average ordered quantity in USA vs France (Scalar subquery subtraction)
SELECT
  (SELECT AVG(o.quantity) FROM customers c JOIN orders o ON c.cid = o.cid WHERE c.residence = 'USA')
- (SELECT AVG(o.quantity) FROM customers c JOIN orders o ON c.cid = o.cid WHERE c.residence = 'France')
AS difference;

-- Q4: Products ordered by EVERY French customer (Relational Division via GROUP BY + HAVING)
SELECT p.pname
FROM customers c
JOIN orders o   ON c.cid = o.cid
JOIN products p ON o.pid = p.pid
WHERE c.residence = 'France'
GROUP BY p.pid, p.pname
HAVING COUNT(DISTINCT c.cid) = (
  SELECT COUNT(cid) FROM customers WHERE residence = 'France'
);
```

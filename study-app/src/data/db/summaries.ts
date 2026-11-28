import type { ChapterSummary } from '../../types';

export const DB_SUMMARIES_EN: ChapterSummary[] = [
  {
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    title: 'Relational Model, DDL, Keys, Views & Database Modification',
    tldr: 'Master schema vs instance, DDL vs DML, PRIMARY KEY vs UNIQUE vs FOREIGN KEY rules, parent-first script ordering, views as algebraic macros, and two-stage SQL DELETE semantics.',
    keyTakeaways: [
      'A relation schema (structure) is distinct from a relation instance (current rows); SQL tables are bags unless keys prevent duplicates.',
      'PRIMARY KEY allows only ONE per table and strictly forbids NULL; UNIQUE allows multiple constraints per table and allows NULLs in standard SQL.',
      'FOREIGN KEY referenced columns MUST be declared PRIMARY KEY or UNIQUE in the parent table.',
      'CREATE and INSERT parents BEFORE children; DROP and DELETE children (and views) BEFORE parents; cyclic FKs require ALTER TABLE ADD CONSTRAINT.',
      'SQL DELETE executes in TWO STAGES: first mark all matching tuples on the initial state, then delete all marked tuples simultaneously.',
    ],
    coreConcepts: [
      {
        heading: 'Schema, Data Types & NULL Semantics',
        points: [
          'DECIMAL(4,2) allows 4 total digits with 2 fractional (max 99.99, NOT 123.45). CHAR(n) is fixed-length; VARCHAR(n) is variable-length.',
          'Strings use single quotes with doubled internal quotes (\'Joe\'\'s Bar\'). Dates use DATE \'yyyy-mm-dd\'.',
          'NULL means missing/unknown or inapplicable — never equal to 0 or empty string. Omitting a column uses DEFAULT (else NULL), whereas explicit NULL overrides DEFAULT.',
        ],
      },
      {
        heading: 'Views & Updatability',
        points: [
          'A view is a virtual table defined by SELECT; the DBMS splices its relational algebra tree into outer queries so selections push down before joins.',
          'Simple single-table views may be updatable (PostgreSQL/MySQL), whereas multi-table join views or SQLite ordinary views forbid direct writes.',
          'DROP VIEW deletes the definition only — base tables remain untouched.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Natural Name Keys vs Surrogate ID / Code Keys (Lab 1)',
        headers: ['Criterion', 'Name-Based Keys', 'ID / Code Keys'],
        rows: [
          ['Storage', 'Repeats strings in Enrollment', 'Compact IDs/codes'],
          ['Rename a course', 'Alters referenced PK → breaks/cascades FKs', 'Simple UPDATE Course.name; FKs untouched'],
          ['Homonyms', 'Forbidden (PK collision on Fname, Sname)', 'Supported cleanly via distinct student_ID'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Two-Stage Correlated DELETE (Deletes BOTH Bud & Bud Lite!)',
        language: 'sql',
        code: `DELETE FROM Beers b
WHERE EXISTS (
  SELECT name FROM Beers
  WHERE manf = b.manf AND name <> b.name
);`,
      },
    ],
    examTraps: [
      'DELETE FROM T empties all rows but preserves the schema; DROP TABLE T destroys both data AND schema.',
      'Inserting an explicit NULL into a column with a DEFAULT value stores NULL — DEFAULT only fires when the column is omitted.',
      'In SQLite, PKs can unexpectedly accept NULL unless NOT NULL is explicit and FKs require PRAGMA foreign_keys = ON — always state the SQL Standard rule on exams!',
    ],
  },
  {
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    title: 'Advanced SQL Queries & Relational Algebra',
    tldr: 'The core SQL exam battlefield: 3-Valued Logic (TRUE/FALSE/UNKNOWN), SQL92 Joins & Anti-Joins, Correlated Subqueries, Relational Division, ONLY_FULL_GROUP_BY, and Classic/Bag Relational Algebra.',
    keyTakeaways: [
      'Logical execution order: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY (written order is strictly SELECT-FROM-WHERE-GROUP BY-HAVING-ORDER BY).',
      'Any comparison with NULL yields UNKNOWN; WHERE keeps ONLY TRUE, so (price < 2 OR price >= 2) drops NULL rows and NOT IN (subquery with NULL) returns 0 rows!',
      'Anti-join pattern: LEFT JOIN R ON ... WHERE R.pk IS NULL. Putting right-table filters in WHERE silently turns LEFT JOIN into INNER JOIN!',
      'Relational Division ("ALL"): Double NOT EXISTS (no counterexample exists) OR COUNT(DISTINCT x) = (SELECT COUNT(DISTINCT x) ...).',
      'Under ONLY_FULL_GROUP_BY, every SELECT/HAVING expression (outside subqueries) must be in GROUP BY or aggregated; always GROUP BY EID, ENAME (two SMITHs exist in company.sql!).',
    ],
    coreConcepts: [
      {
        heading: 'Subquery Edge Cases (Scalar, IN, EXISTS, ANY, ALL)',
        points: [
          'Empty subquery: x op ANY(∅) = FALSE, x op ALL(∅) = TRUE (vacuous truth!), x IN(∅) = FALSE, x NOT IN(∅) = TRUE.',
          'NULL in subquery: x NOT IN (10, NULL) evaluates to (x<>10 AND x<>NULL) = UNKNOWN or FALSE → NEVER TRUE! Always filter WHERE col IS NOT NULL or use NOT EXISTS.',
          'Four-way inclusion distinction (Lab 2 Part 5): "no emp < 1000" (includes empty dept), "some emp < 1000", "ONLY emps < 1000", vs "ALL OF the company\'s emps < 1000" (inverse inclusion!).',
        ],
      },
      {
        heading: 'Classic & Extended Bag Relational Algebra',
        points: [
          'Operators: σ (selection), π (projection), ρ (renaming), × (product), ⋈_C (theta-join = σ_C(R × S)), ⋈ (natural join). Precedence: [σ,π,ρ] > [×,⋈] > ∩ > [∪,-].',
          'Bags (multisets): Union = nR + nS, Intersection = min(nR, nS), Difference = max(nR - nS, 0). Idempotence (S ∪ S = S) FAILS on bags!',
          'Extended operators: δ (DISTINCT), τ (ORDER BY — returns a LIST, neither set nor bag!), γ (GROUP BY + aggregates; NULLs form one distinct group).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'COUNT(*) vs COUNT(col) vs AVG(col) vs AVG(COALESCE(col,0))',
        headers: ['Expression', 'Behavior on NULLs', 'Behavior on Empty Set'],
        rows: [
          ['COUNT(*)', 'Counts EVERY row (incl. LEFT JOIN NULL-padded rows!)', '0'],
          ['COUNT(col)', 'Counts ONLY non-NULL values in col', '0'],
          ['SUM / AVG / MIN / MAX', 'Ignores NULL values', 'NULL'],
          ['AVG(COALESCE(col, 0))', 'Counts NULLs as 0 in denominator & numerator', 'NULL'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Relational Division (Employees with a Mission in ALL Cities)',
        language: 'sql',
        code: `SELECT e.*
FROM EMP e
WHERE NOT EXISTS (
  SELECT 1 FROM MISSION cities
  WHERE NOT EXISTS (
    SELECT 1 FROM MISSION m
    WHERE m.EID = e.EID AND m.MLOC = cities.MLOC
  )
);`,
      },
      {
        title: 'All (Department × Job) Combinations Including Zero Counts',
        language: 'sql',
        code: `SELECT d.DNAME, j.JOB, COUNT(e.EID) AS emp_count
FROM DEPT d
CROSS JOIN (SELECT DISTINCT JOB FROM EMP) j
LEFT JOIN EMP e ON e.DID = d.DID AND e.JOB = j.JOB
GROUP BY d.DID, d.DNAME, j.JOB;`,
      },
    ],
    examTraps: [
      'WHERE EID NOT IN (SELECT MGR FROM EMP) returns ZERO ROWS because KING has MGR = NULL! Fix: add WHERE MGR IS NOT NULL or use NOT EXISTS.',
      'Never write WHERE AVG(SAL) > 2000 or MAX(AVG(SAL)) — aggregates belong in HAVING, and double aggregation requires a subquery in FROM or >= ALL.',
      'In "departments with >= 5 employees and no salary < 900", putting WHERE SAL >= 900 is WRONG — you must keep all employees and check HAVING COUNT(*) >= 5 AND MIN(SAL) >= 900!',
      'Using COUNT(m.MLOC) instead of COUNT(DISTINCT m.MLOC) fails relational division when an employee has multiple missions in the same city (e.g., BLAKE in CHICAGO).',
    ],
  },
  {
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    title: 'Constraints, Assertions & Triggers',
    tldr: 'Enforcing invariants via Foreign Key policies (RESTRICT/CASCADE/SET NULL), Attribute & Tuple CHECK constraints, Database Assertions, and ECA Triggers (Standard SQL vs MySQL).',
    keyTakeaways: [
      'Child INSERT/UPDATE with a nonexistent FK value is ALWAYS rejected regardless of ON DELETE/ON UPDATE policy.',
      'ON DELETE and ON UPDATE policies (RESTRICT, CASCADE, SET NULL) are independent; SET NULL is invalid if the child FK column is NOT NULL or part of PK.',
      'CHECK constraints pass on BOTH TRUE and UNKNOWN (only FALSE fails!) — so CHECK(SAL > 0) does NOT forbid NULL!',
      'DELETE can violate an AVG(SAL) <= 5000 invariant by removing a low salary; updates changing DID threaten BOTH OLD.DID and NEW.DID.',
      'Triggers are ECA rules: BEFORE (validate/normalize NEW) vs AFTER (log/propagate; still inside the same transaction, NOT after COMMIT!).',
    ],
    coreConcepts: [
      {
        heading: 'CHECK & Assertions vs MySQL Reality',
        points: [
          'Attribute CHECK(beer IN (SELECT name FROM Beers)) is only checked on Sells INSERT/UPDATE, NOT on Beers DELETE (unlike true FKs).',
          'MySQL forbids subqueries, cross-table refs, and non-deterministic functions (CURRENT_DATE) in CHECK, and lacks CREATE ASSERTION → emulate with triggers.',
          'Assertions (CREATE ASSERTION) enforce global multi-table invariants; minimal checking identifies exactly which operations can break them (e.g., FewBar: only INSERT Bars or DELETE Drinkers).',
        ],
      },
      {
        heading: 'Triggers: Standard SQL vs MySQL',
        points: [
          'Availability: INSERT → NEW only; DELETE → OLD only; UPDATE → OLD (read-only) & NEW (modifiable in BEFORE triggers via SET NEW.col = ...).',
          'Standard SQL supports FOR EACH STATEMENT, WHEN(...), REFERENCING, and INSTEAD OF on views; MySQL supports FOR EACH ROW only, IF inside BEGIN...END, SIGNAL SQLSTATE \'45000\', and requires DELIMITER $$',
          'Audit history (SALHIST): do NOT add ON DELETE CASCADE to SALHIST, and use NULL-safe NOT (NEW.SAL <=> OLD.SAL) to detect salary changes.',
        ],
      },
    ],
    snippets: [
      {
        title: 'MySQL BEFORE INSERT Validation + Normalization Trigger',
        language: 'sql',
        code: `DELIMITER $$
CREATE TRIGGER emp_guard_ins
BEFORE INSERT ON EMP FOR EACH ROW
BEGIN
  IF NEW.SAL IS NULL OR NEW.SAL <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Positive salary required';
  END IF;
  IF NEW.HIRED > CURRENT_DATE THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Future hire date forbidden';
  END IF;
  SET NEW.ENAME = UPPER(NEW.ENAME);
END$$
DELIMITER ;`,
      },
    ],
    examTraps: [
      'CHECK(SAL > 0) accepts SAL = NULL because NULL > 0 is UNKNOWN and CHECK only rejects FALSE!',
      'AFTER triggers execute immediately after the row write inside the transaction — NEVER "after COMMIT".',
      'MySQL native FK cascades (ON DELETE CASCADE) do NOT fire triggers on the child table!',
      'One MySQL trigger binds to one event only: enforcing a rule requires BOTH BEFORE INSERT and BEFORE UPDATE (plus BEFORE DELETE for AVG invariants).',
    ],
  },
  {
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    title: 'Transactions, Isolation Levels, Deadlocks & JDBC',
    tldr: 'Master ACID properties, implicit commit/rollback triggers, Dirty/Fuzzy/Phantom read phenomena, the 4 SQL isolation levels, deadlock cycles, and proper JDBC Connection transaction control.',
    keyTakeaways: [
      'ACID: Atomicity handles crashes, Isolation handles concurrency, Durability persists committed data, and Consistency is ensured by the programmer + constraints.',
      'DDL statements (CREATE/ALTER/DROP TABLE) and starting a new START TRANSACTION trigger an IMPLICIT COMMIT; crashes/disconnects/errors trigger IMPLICIT ROLLBACK.',
      'Isolation level is set BEFORE the first statement of a transaction and is a PERSONAL choice — it controls what YOUR transaction sees, not what others see.',
      '4 levels: READ UNCOMMITTED (all 3 phenomena), READ COMMITTED (no dirty reads), REPEATABLE READ (no dirty/fuzzy; MySQL default), SERIALIZABLE (none; serial equivalence).',
      'In JDBC, NEVER run COMMIT/ROLLBACK/START TRANSACTION via executeUpdate(); use conn.setAutoCommit(false), conn.setTransactionIsolation(), conn.commit(), and conn.rollback() in catch(SQLException).',
    ],
    coreConcepts: [
      {
        heading: 'The 3 Read Phenomena & Sally/Joe Interleaving',
        points: [
          'Dirty Read: reading uncommitted writes that may later ROLLBACK (prevented by READ COMMITTED and above).',
          'Non-Repeatable (Fuzzy) Read: reading the same row twice and seeing different updated values (prevented by REPEATABLE READ and above).',
          'Phantom Read: running the same range query twice and getting different rows due to concurrent INSERT/DELETE (prevented by SERIALIZABLE).',
          'Sally (max)(min) + Joe (del)(ins): under READ COMMITTED, (max)(del)(ins)(min) yields MAX(3.00) < MIN(3.50) if Joe commits!',
        ],
      },
      {
        heading: 'Deadlocks & Concurrency Trade-Off',
        points: [
          'Pessimistic (locks) vs Optimistic (timestamps): higher isolation reduces throughput due to blocking/locks.',
          'Deadlock: T1 holds lock on pid=1 waiting for pid=2 while T2 holds pid=2 waiting for pid=1 → MySQL Error 1213 aborts one victim.',
          'Prevention: enforce a consistent global lock acquisition order (e.g., always lock lower PK first).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'SQL Standard Isolation Levels vs Read Phenomena',
        headers: ['Isolation Level', 'Dirty Read', 'Non-Repeatable (Fuzzy)', 'Phantom Read'],
        rows: [
          ['READ UNCOMMITTED', 'Possible', 'Possible', 'Possible'],
          ['READ COMMITTED', 'Not possible', 'Possible', 'Possible'],
          ['REPEATABLE READ (InnoDB default)', 'Not possible', 'Not possible', 'Possible (SQL std)'],
          ['SERIALIZABLE', 'Not possible', 'Not possible', 'Not possible'],
        ],
      },
    ],
    examTraps: [
      'If T1 runs SERIALIZABLE and T2 runs READ UNCOMMITTED, T2 CAN still dirty-read T1 — isolation level only protects the transaction that sets it!',
      'Running CREATE TABLE inside an open transaction silently COMMITs all previous uncommitted changes!',
      'SERIALIZABLE is MORE than just forbidding the 3 read phenomena — it guarantees serial equivalence (no write skew / lost updates).',
      'In MySQL, transactions require ENGINE=InnoDB (MyISAM ignores rollback and isolation).',
    ],
  },
  {
    chapterId: '05.db-sql-psm-procedures',
    chapterNumber: 5,
    title: 'SQL/PSM: Stored Procedures, Functions & Cursors',
    tldr: 'Write server-side procedures and functions in SQL/PSM (and MySQL): IN/OUT/INOUT modes, IF/ELSEIF/CASE, LOOP/WHILE/REPEAT, SELECT INTO, cursors, SQLSTATE \'02000\', and MySQL handlers.',
    keyTakeaways: [
      'Procedures use CREATE PROCEDURE and are invoked with CALL; Functions use CREATE FUNCTION ... RETURNS <type> and are invoked inside SQL expressions.',
      'SQL/PSM parameter syntax is (mode name type): IN (read-only), OUT (write-only), INOUT (read+write).',
      'Standard SQL/PSM quirk: RETURN <expr> sets the function\'s return value WITHOUT immediately terminating execution (unlike C or MySQL).',
      'General SELECT queries are forbidden in standard PSM; use (1) SET v = (scalar query), (2) SELECT ... INTO v, or (3) Cursors.',
      'Cursor lifecycle: DECLARE c CURSOR FOR <query> → OPEN c → LOOP { FETCH c INTO ...; IF NotFound THEN LEAVE; ... } → CLOSE c (SQLSTATE \'02000\' = no tuple found).',
    ],
    coreConcepts: [
      {
        heading: 'Control Flow & MySQL Strict Declaration Order',
        points: [
          'Branching: IF ... THEN ... ELSEIF ... ELSE ... END IF; and CASE expr WHEN ... ELSE ... END CASE;',
          'Loops: labeled loop1: LOOP ... LEAVE loop1; END LOOP; | WHILE cond DO ... END WHILE; | REPEAT ... UNTIL cond END REPEAT;',
          'MySQL BEGIN...END strict declaration order: 1. Local variables (DECLARE v INT) → 2. Cursors (DECLARE c CURSOR FOR ...) → 3. Handlers (DECLARE CONTINUE HANDLER FOR NOT FOUND ...).',
        ],
      },
    ],
    snippets: [
      {
        title: 'MySQL Cursor + NOT FOUND Handler Template',
        language: 'sql',
        code: `DECLARE v_done INT DEFAULT 0;
DECLARE v_dname VARCHAR(20);
DECLARE cur CURSOR FOR SELECT DNAME FROM DEPT;
DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

OPEN cur;
read_loop: LOOP
  FETCH cur INTO v_dname;
  IF v_done = 1 THEN LEAVE read_loop; END IF;
  -- process v_dname
END LOOP;
CLOSE cur;`,
      },
    ],
    examTraps: [
      'Checking IF v_done = 1 AFTER processing instead of IMMEDIATELY after FETCH processes the last row TWICE!',
      'SQLSTATE \'00000\' = OK, \'02000\' = No tuple found (NOT FOUND), \'45000\' = user-defined error.',
      'Declaring a local variable AFTER a CURSOR or HANDLER in MySQL throws a syntax error.',
    ],
  },
  {
    chapterId: '06.db-oracle-plsql',
    chapterNumber: 6,
    title: 'Oracle PL/SQL: Triggers, %TYPE, %ROWTYPE & Cursors',
    tldr: 'Translate SQL/PSM and MySQL routines to Oracle PL/SQL: :NEW/:OLD colon rules, Oracle\'s FK-chain trigger mutation ban, name-mode-type parameters, := assignment, ELSIF, %TYPE/%ROWTYPE, and EXIT WHEN c%NOTFOUND.',
    keyTakeaways: [
      'Oracle triggers omit REFERENCING and use :NEW / :OLD with a colon inside the action body (NO colon inside a WHEN condition!), terminated by a forward slash "/".',
      'Oracle forbids a trigger on R from modifying R itself OR any table linked to R by a chain of foreign-key constraints (prevents infinite triggering).',
      'PL/SQL parameters are (name mode type) with IN OUT (two words), followed by AS (not BEGIN), and local variables omit DECLARE inside stored procedures.',
      'PL/SQL uses := for assignment (no SET), ELSIF (not ELSEIF), NUMBER/VARCHAR2, anchored R.col%TYPE and R%ROWTYPE / cursor%ROWTYPE.',
      'PL/SQL cursors use CURSOR c IS <query>; and exit loops cleanly via EXIT WHEN c%NOTFOUND; — procedures run via EXEC proc(...) or BEGIN proc(...); END; /.',
    ],
    coreConcepts: [
      {
        heading: 'Anonymous Blocks & Exception Handling',
        points: [
          'Anonymous blocks ([DECLARE ...] BEGIN ... END; /) execute once directly in sqlplus / Oracle Live SQL without storing a schema object.',
          'Functions declare RETURN <type> AS (singular RETURN, not RETURNS!) and print via DBMS_OUTPUT.PUT_LINE(...) with SET SERVEROUTPUT ON.',
          'Oracle handles errors via EXCEPTION WHEN NO_DATA_FOUND THEN ... or user-defined e_custom EXCEPTION; RAISE e_custom;.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'SQL/PSM (MySQL) vs Oracle PL/SQL Quick Diff',
        headers: ['Construct', 'SQL/PSM / MySQL', 'Oracle PL/SQL'],
        rows: [
          ['Parameters', 'IN b CHAR(20) / INOUT', 'b IN Sells.beer%TYPE / IN OUT'],
          ['Assignment', 'SET x = y;', 'x := y;'],
          ['Else-If', 'ELSEIF', 'ELSIF'],
          ['Cursor Declare', 'DECLARE c CURSOR FOR ...;', 'CURSOR c IS ...;'],
          ['Cursor Exit', 'IF NotFound THEN LEAVE lbl;', 'EXIT WHEN c%NOTFOUND;'],
          ['Function Header', 'RETURNS type', 'RETURN type AS'],
          ['Trigger Refs', 'NEW.col / OLD.col', ':NEW.col / :OLD.col (action)'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Oracle PL/SQL Procedure Using Cursor %ROWTYPE',
        language: 'sql',
        code: `CREATE OR REPLACE PROCEDURE JoeGouge AS
  CURSOR c IS SELECT beer, price FROM Sells WHERE bar = 'Joe''s Bar';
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
/`,
      },
    ],
    examTraps: [
      'In Oracle triggers, :NEW and :OLD take a colon (:) inside BEGIN...END, but NO colon in the WHEN (...) condition!',
      'If R.a → S.b and T.c → S.b, an Oracle trigger on R can modify NEITHER R, NOR S, NOR T (entire FK chain is locked!).',
      'Inside PL/SQL, variable assignment uses := (no SET), while SQL UPDATE statements STILL use SET col = val!',
      'Forgetting the trailing "/" on its own line means sqlplus/Live SQL never compiles or executes the block.',
    ],
  },
];

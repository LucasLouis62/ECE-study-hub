import type { MCQQuestion } from '../../types';

export const DB_MCQS: MCQQuestion[] = [
  // ==================== MODULE 01: RELATIONAL MODEL, DDL, KEYS, VIEWS & DML ====================
  {
    id: 'db-mcq-01',
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    topic: 'Two-Stage DELETE Semantics',
    difficulty: 'hard',
    question:
      'Suppose Anheuser-Busch manufactures ONLY two beers: Bud and Bud Lite. After executing the following DELETE statement, how many Anheuser-Busch tuples remain in Beers?',
    code: `DELETE FROM Beers b
WHERE EXISTS (
  SELECT name FROM Beers
  WHERE manf = b.manf AND name <> b.name
);`,
    options: [
      '0 tuples — BOTH Bud and Bud Lite are deleted because SQL evaluates WHERE on the initial snapshot, marks all matching tuples, and then deletes them together',
      '1 tuple — whichever tuple is visited first is deleted, and then the second tuple no longer satisfies EXISTS',
      '2 tuples — correlated subqueries referencing the target table of a DELETE are always no-ops',
      'It is non-deterministic and depends on index scan order (either 1 or 0 tuples)',
    ],
    correctIndex: 0,
    explanation:
      'SQL DELETE executes in two stages: (1) mark every tuple whose WHERE condition is TRUE against the initial state (both Bud and Bud Lite see another beer by Anheuser-Busch), then (2) delete all marked tuples simultaneously.',
  },
  {
    id: 'db-mcq-02',
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    topic: 'DEFAULT vs Explicit NULL',
    difficulty: 'medium',
    question: 'What exact tuple is stored in Drinkers after executing these two statements?',
    code: `CREATE TABLE Drinkers (
  name  CHAR(30) PRIMARY KEY,
  addr  CHAR(50) DEFAULT '123 Sesame St.',
  phone CHAR(16) DEFAULT 'unlisted'
);

INSERT INTO Drinkers (name, addr) VALUES ('Sally', NULL);`,
    options: [
      "('Sally', NULL, 'unlisted')",
      "('Sally', '123 Sesame St.', 'unlisted')",
      "('Sally', NULL, NULL)",
      'Runtime error because NULL cannot be inserted into a column that has a DEFAULT clause',
    ],
    correctIndex: 0,
    explanation:
      'DEFAULT only applies when a column is OMITTED from the INSERT column list (so phone gets \'unlisted\'). Passing an explicit NULL overrides DEFAULT and stores NULL in addr (since addr is nullable).',
  },
  {
    id: 'db-mcq-03',
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    topic: 'DECIMAL(n, p) & String Escaping',
    difficulty: 'medium',
    question: 'Which statement will SUCCEED without error or truncation in standard SQL?',
    code: `CREATE TABLE Sells (
  bar   VARCHAR(20),
  beer  VARCHAR(20),
  price DECIMAL(4, 2)
);`,
    options: [
      "INSERT INTO Sells VALUES ('Joe''s Bar', 'Bud', 99.99);",
      "INSERT INTO Sells VALUES ('Joe\\'s Bar', 'Bud', 123.45);",
      "INSERT INTO Sells VALUES ('Joe''s Bar', 'Bud', 100.00);",
      'INSERT INTO Sells VALUES ("Joe\'s Bar", "Bud", 12.345);',
    ],
    correctIndex: 0,
    explanation:
      'DECIMAL(4, 2) allows 4 total digits with 2 after the decimal point (max 99.99; 100.00 and 123.45 overflow!). Standard SQL escapes a single quote inside a string by doubling it: \'Joe\'\'s Bar\'.',
  },
  {
    id: 'db-mcq-04',
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    topic: 'PRIMARY KEY vs UNIQUE vs FOREIGN KEY',
    difficulty: 'hard',
    question: 'Which statement about SQL standard key constraints is FALSE?',
    options: [
      'A FOREIGN KEY may reference any non-NULL column in another table even if that column is not declared PRIMARY KEY or UNIQUE',
      'A table may have only one PRIMARY KEY, but multiple UNIQUE constraints',
      'In standard SQL, a UNIQUE column may contain multiple tuples with NULL, whereas no attribute of a PRIMARY KEY can ever be NULL',
      'In Enrollment(student_ID, course_code) with PRIMARY KEY (student_ID, course_code), neither column may be NULL and each column individually may repeat across rows',
    ],
    correctIndex: 0,
    explanation:
      'Standard SQL strictly requires that every attribute set referenced by a FOREIGN KEY must be declared PRIMARY KEY or UNIQUE in the parent table.',
  },
  {
    id: 'db-mcq-05',
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    topic: 'Bulk INSERT & Self-Join Deduplication',
    difficulty: 'hard',
    question:
      'From Frequents(drinker, bar), we want to insert into PotBuddies(name) each drinker who frequents at least one bar that Sally frequents (excluding Sally, no duplicates). Which query is BOTH syntactically valid and exact?',
    options: [
      "INSERT INTO PotBuddies (name) SELECT DISTINCT f2.drinker FROM Frequents f1 JOIN Frequents f2 ON f1.bar = f2.bar WHERE f1.drinker = 'Sally' AND f2.drinker <> 'Sally';",
      "INSERT INTO PotBuddies VALUES (SELECT f2.drinker FROM Frequents f1, Frequents f2 WHERE f1.drinker = 'Sally' AND f1.bar = f2.bar);",
      "INSERT INTO PotBuddies (name) SELECT f2.drinker FROM Frequents f1 JOIN Frequents f2 ON f1.drinker <> f2.drinker WHERE f1.drinker = 'Sally';",
      "INSERT INTO PotBuddies (name) SELECT DISTINCT drinker FROM Frequents WHERE bar = 'Sally' AND drinker <> 'Sally';",
    ],
    correctIndex: 0,
    explanation:
      'Option A properly uses INSERT INTO ... SELECT (no VALUES keyword), joins on f1.bar = f2.bar, excludes Sally, and uses DISTINCT so a buddy sharing 3 bars with Sally is only inserted once.',
  },
  {
    id: 'db-mcq-06',
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    topic: 'Cyclic Foreign Keys & Script Order',
    difficulty: 'hard',
    question:
      'Table A has a foreign key referencing Table B, and Table B has a foreign key referencing Table A. How must you create and later drop these tables in standard SQL?',
    options: [
      'Create both tables without the cyclic FK, then add the FK(s) with ALTER TABLE ... ADD CONSTRAINT; to drop them, first DROP CONSTRAINT on at least one FK, then DROP TABLE',
      'Create Table A and Table B inside the same CREATE TABLE statement separated by a comma',
      'Always create Table A first, then Table B; SQL automatically defers schema checks until COMMIT',
      'Cyclic foreign keys are mathematically impossible to declare in any relational DBMS',
    ],
    correctIndex: 0,
    explanation:
      'No linear CREATE/DROP ordering satisfies a cycle directly. You create the base tables first, attach the cyclic FK via ALTER TABLE ... ADD CONSTRAINT, and drop the constraint before dropping the tables.',
  },
  {
    id: 'db-mcq-07',
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    topic: 'Restoring Dropped Constraints',
    difficulty: 'hard',
    question:
      'You dropped fk_enrollment_student from Enrollment(student_ID, course_code, final_grade) and bad rows were inserted. Which diagnostic query finds every orphan enrollment blocking you from restoring the FK?',
    options: [
      'SELECT e.* FROM Enrollment e WHERE e.student_ID IS NOT NULL AND NOT EXISTS (SELECT 1 FROM Student s WHERE s.student_ID = e.student_ID);',
      'SELECT e.* FROM Enrollment e JOIN Student s ON s.student_ID <> e.student_ID;',
      'SELECT e.* FROM Enrollment e WHERE e.student_ID NOT IN (SELECT student_ID FROM Student);',
      'SELECT e.* FROM Enrollment e LEFT JOIN Student s ON s.student_ID = e.student_ID WHERE e.student_ID IS NULL;',
    ],
    correctIndex: 0,
    explanation:
      'Option A safely finds non-NULL student_IDs absent from Student even if Student.student_ID temporarily contains NULLs (which would break Option C\'s NOT IN!). Option B produces a massive non-equi join, and Option D checks e.student_ID instead of s.student_ID.',
  },

  // ==================== MODULE 02: ADVANCED SQL QUERIES & RELATIONAL ALGEBRA (EXTRA HARD!) ====================
  {
    id: 'db-mcq-08',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'NOT IN + NULL Killer Trap',
    difficulty: 'hard',
    question:
      'In company.sql, EMP has 15 employees. KING (EID=7839) has MGR = NULL, while 7566, 7698, 7782, 7788, 7902, 7839 appear as non-NULL values in MGR. How many rows does this query return?',
    code: `SELECT ENAME
FROM EMP
WHERE EID NOT IN (SELECT MGR FROM EMP);`,
    options: [
      '0 rows — because KING has MGR = NULL, so (EID <> NULL) evaluates to UNKNOWN and the entire NOT IN conjunction can NEVER be TRUE',
      '9 rows — all employees who do not manage anyone',
      '8 rows — all non-managers except KING',
      'Runtime error because IN/NOT IN cannot handle NULL values in a subquery',
    ],
    correctIndex: 0,
    explanation:
      'KILLER EXAM TRAP! x NOT IN (v1, v2, NULL) expands to (x <> v1 AND x <> v2 AND x <> NULL). Since x <> NULL is UNKNOWN, the AND evaluates to FALSE or UNKNOWN for EVERY row, returning 0 rows! Fix: add WHERE MGR IS NOT NULL inside the subquery or use NOT EXISTS.',
  },
  {
    id: 'db-mcq-09',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: '3-Valued Logic & Law of Excluded Middle',
    difficulty: 'hard',
    question:
      'Table Sells has 3 rows: (Joe, Bud, 2.50), (Joe, Miller, 1.50), (Sue, Coors, NULL). How many rows does the following query return?',
    code: `SELECT bar, beer
FROM Sells
WHERE (price < 2.00 OR price >= 2.00)
  AND NOT (price = 999);`,
    options: [
      '2 rows — (Sue, Coors, NULL) is excluded because (UNKNOWN OR UNKNOWN) is UNKNOWN, and WHERE only keeps TRUE',
      '3 rows — (price < 2.00 OR price >= 2.00) is a tautology that is always TRUE',
      '1 row — only (Joe, Miller, 1.50)',
      '0 rows — because one NULL in the column poisons the whole query',
    ],
    correctIndex: 0,
    explanation:
      'In SQL 3-Valued Logic, the Law of Excluded Middle (p OR NOT p = TRUE) FAILS! For price = NULL: (NULL < 2.00) is UNKNOWN, (NULL >= 2.00) is UNKNOWN, UNKNOWN OR UNKNOWN = UNKNOWN, and NOT(UNKNOWN) = UNKNOWN. WHERE keeps ONLY TRUE, dropping (Sue, Coors).',
  },
  {
    id: 'db-mcq-10',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'NULL Arithmetic & Commission Trap',
    difficulty: 'medium',
    question:
      'In EMP(EID, ENAME, SAL, COMM), TURNER has SAL=1500, COMM=0.00; ALLEN has SAL=1600, COMM=300.00; KING has SAL=5000, COMM=NULL. Which query correctly finds EVERY employee whose commission is strictly less than 25% of their salary, counting missing commissions as 0.0?',
    options: [
      'SELECT * FROM EMP WHERE COALESCE(COMM, 0) < 0.25 * SAL;',
      'SELECT * FROM EMP WHERE COMM < 0.25 * SAL;',
      'SELECT * FROM EMP WHERE COMM <= 0.25 * SAL OR COMM = NULL;',
      'SELECT * FROM EMP WHERE SAL + COMM < 1.25 * SAL;',
    ],
    correctIndex: 0,
    explanation:
      'COALESCE(COMM, 0) turns NULL into 0 so KING (0 < 1250) and TURNER (0 < 375) are included, while strictly "<" enforces "less than 25%". Option B drops all NULL rows; Option C uses invalid "= NULL" and wrong "<="; Option D yields NULL for SAL + NULL.',
  },
  {
    id: 'db-mcq-11',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'LEFT JOIN: ON vs WHERE Trap',
    difficulty: 'hard',
    question:
      'We want EVERY department (including DEPT 40 OPERATIONS which has 0 employees) along with the count of employees in that department earning strictly more than 2000. Which query is 100% CORRECT?',
    options: [
      'SELECT d.DNAME, COUNT(e.EID) FROM DEPT d LEFT JOIN EMP e ON e.DID = d.DID AND e.SAL > 2000 GROUP BY d.DID, d.DNAME;',
      'SELECT d.DNAME, COUNT(e.EID) FROM DEPT d LEFT JOIN EMP e ON e.DID = d.DID WHERE e.SAL > 2000 GROUP BY d.DID, d.DNAME;',
      'SELECT d.DNAME, COUNT(*) FROM DEPT d LEFT JOIN EMP e ON e.DID = d.DID AND e.SAL > 2000 GROUP BY d.DID, d.DNAME;',
      'SELECT d.DNAME, COUNT(e.EID) FROM DEPT d LEFT JOIN EMP e ON e.DID = d.DID GROUP BY d.DID, d.DNAME HAVING e.SAL > 2000;',
    ],
    correctIndex: 0,
    explanation:
      'DOUBLE TRAP! (1) Putting e.SAL > 2000 in WHERE (Option B) discards NULL-padded rows and drops DEPT 40! It MUST go in ON. (2) Using COUNT(*) (Option C) returns 1 instead of 0 for DEPT 40 because the NULL-padded row still counts as 1 row! You MUST use COUNT(e.EID). Option D violates ONLY_FULL_GROUP_BY.',
  },
  {
    id: 'db-mcq-12',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Self Anti-Join Maximum Without MAX()',
    difficulty: 'hard',
    question:
      'Write a query using ONLY SQL92 joins (NO MAX, NO subqueries, NO LIMIT) to return the name(s) of the employee(s) with the highest salary (preserving ties):',
    options: [
      'SELECT e.ENAME FROM EMP e LEFT JOIN EMP h ON h.SAL > e.SAL WHERE h.EID IS NULL AND e.SAL IS NOT NULL;',
      'SELECT e.ENAME FROM EMP e JOIN EMP h ON e.SAL >= h.SAL;',
      'SELECT e.ENAME FROM EMP e LEFT JOIN EMP h ON h.SAL >= e.SAL WHERE h.EID IS NULL;',
      'SELECT e.ENAME FROM EMP e LEFT JOIN EMP h ON h.SAL < e.SAL WHERE h.EID IS NULL;',
    ],
    correctIndex: 0,
    explanation:
      'An employee e has the maximum salary iff NO other employee h has h.SAL > e.SAL (strictly greater!). Option C uses >= so every employee matches themselves (0 rows returned!). Option D finds the MINIMUM salary instead of the maximum.',
  },
  {
    id: 'db-mcq-13',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Relational Division (ALL Cities)',
    difficulty: 'hard',
    question:
      'Which query is GUARANTEED to find every employee who completed at least one mission in ALL cities listed in MISSION(MID, EID, CNAME, MLOC, ENDD) — even when an employee like BLAKE did 2 missions in CHICAGO?',
    options: [
      `SELECT e.* FROM EMP e
WHERE NOT EXISTS (
  SELECT 1 FROM MISSION c
  WHERE NOT EXISTS (
    SELECT 1 FROM MISSION m WHERE m.EID = e.EID AND m.MLOC = c.MLOC
  )
);`,
      `SELECT e.* FROM EMP e
WHERE (SELECT COUNT(m.MLOC) FROM MISSION m WHERE m.EID = e.EID)
    = (SELECT COUNT(DISTINCT MLOC) FROM MISSION);`,
      `SELECT e.* FROM EMP e
WHERE EXISTS (
  SELECT 1 FROM MISSION c
  WHERE EXISTS (SELECT 1 FROM MISSION m WHERE m.EID = e.EID AND m.MLOC = c.MLOC)
);`,
      `SELECT e.* FROM EMP e JOIN MISSION m ON m.EID = e.EID
WHERE m.MLOC = ALL (SELECT DISTINCT MLOC FROM MISSION);`,
    ],
    correctIndex: 0,
    explanation:
      'Double NOT EXISTS implements universal quantification: "there does NOT exist a city c in MISSION where employee e has NO mission". Option B fails because COUNT(m.MLOC) lacks DISTINCT (5 missions in CHICAGO would falsely equal 5 distinct cities!). Option C means "at least one city", and Option D asks for a single mission whose MLOC equals EVERY city simultaneously (impossible if >= 2 cities).',
  },
  {
    id: 'db-mcq-14',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Quantification Inclusion Trap (ONLY vs ALL OF vs NO)',
    difficulty: 'hard',
    question:
      'Lab 2 Part 5.4 asks: "Find the departments with ALL OF the employees earning less than 1,000" (meaning every employee in the entire company who earns < 1000 works in that department). Which query expresses this EXACT condition?',
    options: [
      `SELECT d.* FROM DEPT d
WHERE NOT EXISTS (
  SELECT 1 FROM EMP e
  WHERE e.SAL < 1000 AND (e.DID IS NULL OR e.DID <> d.DID)
);`,
      `SELECT d.* FROM DEPT d
WHERE NOT EXISTS (
  SELECT 1 FROM EMP e WHERE e.DID = d.DID AND e.SAL >= 1000
);`,
      `SELECT d.* FROM DEPT d
WHERE NOT EXISTS (
  SELECT 1 FROM EMP e WHERE e.DID = d.DID AND e.SAL < 1000
);`,
      `SELECT d.* FROM DEPT d JOIN EMP e ON e.DID = d.DID
GROUP BY d.DID, d.DNAME HAVING MAX(e.SAL) < 1000;`,
    ],
    correctIndex: 0,
    explanation:
      'BRUTAL PROFESSOR TRAP! Distinguish all 4 sentences:\n- Option A ("ALL OF the employees < 1000"): NO employee earning < 1000 is outside dept d (inverse inclusion: low_paid ⊆ dept_d).\n- Option B & D ("ONLY employees < 1000"): every employee INSIDE dept d earns < 1000 (dept_d ⊆ low_paid).\n- Option C ("NO employee < 1000"): dept d has zero employees earning < 1000.',
  },
  {
    id: 'db-mcq-15',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Quantification Trap: NO Employee < 1000',
    difficulty: 'hard',
    question:
      'In company.sql, DEPT 40 (OPERATIONS) has 0 employees, DEPT 10 has min SAL 1300, DEPT 20 has SMITH (800), DEPT 30 has JAMES (950). Which query correctly returns BOTH DEPT 10 AND DEPT 40 for "Find the departments with NO employee earning less than 1,000"?',
    options: [
      'SELECT d.* FROM DEPT d WHERE NOT EXISTS (SELECT 1 FROM EMP e WHERE e.DID = d.DID AND e.SAL < 1000);',
      'SELECT d.* FROM DEPT d JOIN EMP e ON e.DID = d.DID GROUP BY d.DID, d.DNAME, d.DLOC HAVING MIN(e.SAL) >= 1000;',
      'SELECT DISTINCT d.* FROM DEPT d JOIN EMP e ON e.DID = d.DID WHERE e.SAL >= 1000;',
      'SELECT d.* FROM DEPT d WHERE d.DID NOT IN (SELECT DID FROM EMP WHERE SAL < 1000) AND EXISTS (SELECT 1 FROM EMP e WHERE e.DID = d.DID);',
    ],
    correctIndex: 0,
    explanation:
      'An empty department (DEPT 40) vacuously has NO employee earning < 1000! Option A returns both DEPT 10 and DEPT 40. Options B and D drop empty DEPT 40 (INNER JOIN / EXISTS). Option C is doubly broken: it drops DEPT 40 AND wrongly includes DEPT 20 and DEPT 30 because they have at least one employee >= 1000!',
  },
  {
    id: 'db-mcq-16',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'WHERE vs HAVING Trap (Lab 2 Q4.9)',
    difficulty: 'hard',
    question:
      'Why is Query X WRONG for "Find the names of departments with at least 5 employees and NO salary less than 900"?',
    code: `-- Query X (BUGGY)
SELECT d.DNAME
FROM DEPT d JOIN EMP e ON e.DID = d.DID
WHERE e.SAL >= 900
GROUP BY d.DID, d.DNAME
HAVING COUNT(e.EID) >= 5;`,
    options: [
      'Because WHERE e.SAL >= 900 removes low-paid employees BEFORE grouping — so a department with 6 employees (five >= 900 and one earning 800) would wrongly pass! It must use HAVING COUNT(e.EID) >= 5 AND MIN(e.SAL) >= 900 without the WHERE filter.',
      'Because COUNT(e.EID) cannot be used in HAVING when WHERE filters e.SAL',
      'Because GROUP BY d.DID, d.DNAME violates ONLY_FULL_GROUP_BY',
      'Query X is actually completely equivalent to putting MIN(e.SAL) >= 900 in HAVING',
    ],
    correctIndex: 0,
    explanation:
      'Classic WHERE-vs-HAVING trap! Filtering WHERE e.SAL >= 900 hides the offending 800-salary employee from the group. Keeping all rows and checking HAVING COUNT(e.EID) >= 5 AND MIN(e.SAL) >= 900 correctly rejects any department containing a salary < 900.',
  },
  {
    id: 'db-mcq-17',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Homonyms Trap in company.sql (GROUP BY)',
    difficulty: 'hard',
    question:
      'In company.sql, there are TWO different employees named SMITH (EID=8000 MANAGER with 1 mission, and EID=7369 CLERK with 1 mission). What is the bug in this query asking "For each employee in EMP, display their name and number of missions"?',
    code: `SELECT e.ENAME, COUNT(m.MID) AS nb_missions
FROM EMP e LEFT JOIN MISSION m ON m.EID = e.EID
GROUP BY e.ENAME;`,
    options: [
      'It merges the two distinct SMITH employees into a single row with nb_missions = 2! You must GROUP BY e.EID, e.ENAME.',
      'COUNT(m.MID) returns 1 instead of 0 for employees with no missions',
      'LEFT JOIN drops employees who have no missions',
      'GROUP BY e.ENAME is illegal under ONLY_FULL_GROUP_BY',
    ],
    correctIndex: 0,
    explanation:
      'The professor specifically planted TWO SMITHs in company.sql to catch students who group only by ENAME! Grouping by (e.EID, e.ENAME) keeps each employee separate while staying 100% legal under ONLY_FULL_GROUP_BY.',
  },
  {
    id: 'db-mcq-18',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Aggregating an Aggregation (Highest Dept Avg)',
    difficulty: 'hard',
    question:
      'Which query validly returns ALL department(s) (including ties!) that achieve the highest per-department average salary in standard SQL?',
    options: [
      `SELECT d.DID, d.DNAME, AVG(e.SAL) AS avg_sal
FROM DEPT d JOIN EMP e ON e.DID = d.DID
GROUP BY d.DID, d.DNAME
HAVING AVG(e.SAL) >= ALL (
  SELECT AVG(SAL) FROM EMP WHERE DID IS NOT NULL GROUP BY DID
);`,
      `SELECT d.DID, d.DNAME, MAX(AVG(e.SAL))
FROM DEPT d JOIN EMP e ON e.DID = d.DID
GROUP BY d.DID, d.DNAME;`,
      `SELECT d.DID, d.DNAME, AVG(e.SAL) AS avg_sal
FROM DEPT d JOIN EMP e ON e.DID = d.DID
GROUP BY d.DID, d.DNAME
ORDER BY avg_sal DESC LIMIT 1;`,
      `SELECT d.DID, d.DNAME, AVG(e.SAL)
FROM DEPT d JOIN EMP e ON e.DID = d.DID
WHERE AVG(e.SAL) = (SELECT MAX(AVG(SAL)) FROM EMP GROUP BY DID)
GROUP BY d.DID, d.DNAME;`,
    ],
    correctIndex: 0,
    explanation:
      'Standard SQL forbids nested aggregates MAX(AVG(...)) (Options B & D) and aggregates in WHERE (Option D). LIMIT 1 (Option C) silently drops ties! Option A computes per-dept averages in a subquery (filtering DID IS NOT NULL so KING\'s NULL-department group doesn\'t corrupt it!) and keeps every tied winner via >= ALL.',
  },
  {
    id: 'db-mcq-19',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Empty Subquery with ANY vs ALL',
    difficulty: 'hard',
    question:
      'Suppose there are currently ZERO employees with JOB = \'INTERN\' in EMP. What do Query 1 and Query 2 return?',
    code: `-- Query 1
SELECT ENAME FROM EMP
WHERE SAL > ANY (SELECT SAL FROM EMP WHERE JOB = 'INTERN');

-- Query 2
SELECT ENAME FROM EMP
WHERE SAL > ALL (SELECT SAL FROM EMP WHERE JOB = 'INTERN');`,
    options: [
      'Query 1 returns 0 rows (ANY over empty set is FALSE); Query 2 returns ALL employees (ALL over empty set is TRUE)',
      'Query 1 returns ALL employees; Query 2 returns 0 rows',
      'Both queries return 0 rows',
      'Both queries raise a runtime error because the subquery is empty',
    ],
    correctIndex: 0,
    explanation:
      'ANY acts as a generalized OR (identity element = FALSE), so x > ANY(∅) is ALWAYS FALSE. ALL acts as a generalized AND (identity element = TRUE — vacuous truth!), so x > ALL(∅) is ALWAYS TRUE!',
  },
  {
    id: 'db-mcq-20',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'ONLY_FULL_GROUP_BY Illegal Queries',
    difficulty: 'medium',
    question:
      'With SET SESSION sql_mode = \'ONLY_FULL_GROUP_BY\', which of the following queries is ILLEGAL?',
    options: [
      "SELECT bar, MIN(price) FROM Sells WHERE beer = 'Bud';",
      'SELECT bar, MIN(price) FROM Sells GROUP BY bar;',
      "SELECT beer, AVG(price) FROM Sells GROUP BY beer HAVING COUNT(bar) >= 3 OR beer IN (SELECT name FROM Beers WHERE manf = 'Pete''s');",
      'SELECT COUNT(*), COUNT(COMM), AVG(COALESCE(COMM, 0)) FROM EMP;',
    ],
    correctIndex: 0,
    explanation:
      'Option A mixes a non-aggregated attribute (bar) with an aggregate (MIN(price)) without GROUP BY bar — illegal in standard SQL! Option C is completely legal because beer is in GROUP BY, COUNT(bar) is aggregated, and anything is allowed inside a subquery in HAVING.',
  },
  {
    id: 'db-mcq-21',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'CROSS JOIN + LEFT JOIN Zero-Count Matrix (Lab 2 Q5.7)',
    difficulty: 'hard',
    question:
      'Lab 2 Q5.7 asks: "For EVERY department and EVERY job listed in EMP, display DNAME, JOB, and the number of employees in that department with that job (including 0)." Which query works?',
    options: [
      `SELECT d.DNAME, j.JOB, COUNT(e.EID) AS cnt
FROM DEPT d
CROSS JOIN (SELECT DISTINCT JOB FROM EMP) j
LEFT JOIN EMP e ON e.DID = d.DID AND e.JOB = j.JOB
GROUP BY d.DID, d.DNAME, j.JOB;`,
      `SELECT d.DNAME, e.JOB, COUNT(e.EID) AS cnt
FROM DEPT d LEFT JOIN EMP e ON e.DID = d.DID
GROUP BY d.DID, d.DNAME, e.JOB;`,
      `SELECT d.DNAME, j.JOB, COUNT(*) AS cnt
FROM DEPT d
CROSS JOIN (SELECT DISTINCT JOB FROM EMP) j
LEFT JOIN EMP e ON e.DID = d.DID AND e.JOB = j.JOB
GROUP BY d.DID, d.DNAME, j.JOB;`,
      `SELECT d.DNAME, j.JOB, COUNT(e.EID) AS cnt
FROM DEPT d
CROSS JOIN (SELECT DISTINCT JOB FROM EMP) j
LEFT JOIN EMP e ON e.DID = d.DID
WHERE e.JOB = j.JOB
GROUP BY d.DID, d.DNAME, j.JOB;`,
    ],
    correctIndex: 0,
    explanation:
      'You must build the full (DEPT × distinct JOB) grid via CROSS JOIN, then LEFT JOIN EMP on BOTH e.DID = d.DID AND e.JOB = j.JOB, and count with COUNT(e.EID) (Option C\'s COUNT(*) wrongly turns 0s into 1s; Option D\'s WHERE e.JOB = j.JOB kills the LEFT JOIN; Option B omits absent (dept, job) pairs).',
  },
  {
    id: 'db-mcq-22',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Correlated vs Standalone Subquery',
    difficulty: 'medium',
    question: 'What does this query output, and is its subquery standalone or correlated?',
    code: `SELECT bar, beer, price
FROM Sells s
WHERE price = (
  SELECT MAX(price)
  FROM Sells
  WHERE bar = s.bar
);`,
    options: [
      'Correlated subquery — outputs the highest-priced beer(s) WITHIN EACH BAR (preserving ties per bar)',
      'Standalone subquery — outputs the single most expensive beer across ALL bars',
      'Correlated subquery — outputs only one beer across the entire database',
      'Illegal query because Sells cannot appear in both the outer FROM and inner FROM',
    ],
    correctIndex: 0,
    explanation:
      'Because the inner WHERE references outer alias s.bar, it is a correlated subquery logically evaluated for each outer tuple, returning the maximum-priced beer(s) per bar.',
  },
  {
    id: 'db-mcq-23',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Graded Lab Prep (Revision TP noté Q4)',
    difficulty: 'hard',
    question:
      'Given customers(cid, cname, residence), products(pid, pname, price), orders(oid, cid, pid, quantity, odate), which query finds the names of products ordered by EVERY customer living in France?',
    options: [
      `SELECT p.pname
FROM customers c
JOIN orders o ON c.cid = o.cid
JOIN products p ON o.pid = p.pid
WHERE c.residence = 'France'
GROUP BY p.pid, p.pname
HAVING COUNT(DISTINCT c.cid) = (
  SELECT COUNT(cid) FROM customers WHERE residence = 'France'
);`,
      `SELECT p.pname
FROM customers c JOIN orders o ON c.cid = o.cid JOIN products p ON o.pid = p.pid
WHERE c.residence = 'France'
GROUP BY p.pid, p.pname
HAVING COUNT(c.cid) = (SELECT COUNT(cid) FROM customers WHERE residence = 'France');`,
      `SELECT p.pname
FROM products p JOIN orders o ON p.pid = o.pid
WHERE o.cid = ALL (SELECT cid FROM customers WHERE residence = 'France');`,
      `SELECT p.pname
FROM customers c JOIN orders o ON c.cid = o.cid JOIN products p ON o.pid = p.pid
GROUP BY p.pid, p.pname
HAVING COUNT(DISTINCT c.cid) = (SELECT COUNT(cid) FROM customers WHERE residence = 'France');`,
    ],
    correctIndex: 0,
    explanation:
      'Exact pattern from Revision TP noté Q4! Option A filters to French customers FIRST, groups by (p.pid, p.pname), and checks COUNT(DISTINCT c.cid) equals total French customers. Option B breaks if one French customer ordered the product twice; Option D counts non-French buyers too!',
  },
  {
    id: 'db-mcq-24',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'SQL92 Anti-Join: Hired Before ALL Accounting Employees',
    difficulty: 'hard',
    question:
      'Which query correctly finds the names of employees hired strictly BEFORE ALL employees of the ACCOUNTING department (assuming ACCOUNTING has >= 1 employee)?',
    options: [
      `SELECT e.ENAME FROM EMP e
WHERE e.HIRED < ALL (
  SELECT a.HIRED FROM EMP a JOIN DEPT d ON d.DID = a.DID
  WHERE d.DNAME = 'ACCOUNTING'
);`,
      `SELECT e.ENAME FROM EMP e
WHERE e.HIRED < ANY (
  SELECT a.HIRED FROM EMP a JOIN DEPT d ON d.DID = a.DID
  WHERE d.DNAME = 'ACCOUNTING'
);`,
      `SELECT e.ENAME FROM EMP e
JOIN EMP a ON e.HIRED < a.HIRED
JOIN DEPT d ON d.DID = a.DID
WHERE d.DNAME = 'ACCOUNTING';`,
      `SELECT e.ENAME FROM EMP e
WHERE e.HIRED < (
  SELECT MAX(a.HIRED) FROM EMP a JOIN DEPT d ON d.DID = a.DID
  WHERE d.DNAME = 'ACCOUNTING'
);`,
    ],
    correctIndex: 0,
    explanation:
      '"Before ALL" means earlier than the EARLIEST Accounting hire date: HIRED < ALL(...) ≡ HIRED < MIN(...). Options B, C, and D all test "earlier than AT LEAST ONE Accounting employee" (HIRED < MAX(...))!',
  },
  {
    id: 'db-mcq-25',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Dual-Count Per City (Lab 2 Q5.6)',
    difficulty: 'hard',
    question:
      'Lab 2 Q5.6 asks: "For each city listed in DEPT or MISSION, display the city, the number of employees working in the city (DLOC), and the number of employees who did a mission in the city (MLOC)." What subtle trap breaks a naive JOIN of DEPT, EMP, and MISSION?',
    options: [
      'Joining EMP (workers) and MISSION (visitors) directly on city creates a Cartesian fan-out per city AND double-counts an employee who did 2 missions in the same city — you must build the city list via UNION and count DISTINCT EIDs separately (or via scalar correlated subqueries)',
      'UNION removes cities that appear in both DEPT and MISSION',
      'COUNT(DISTINCT EID) cannot be used with UNION',
      'DEPT.DLOC and MISSION.MLOC cannot be compared because their column names differ',
    ],
    correctIndex: 0,
    explanation:
      'If 3 employees work in CHICAGO and BLAKE did 2 missions in CHICAGO, a direct 3-way join multiplies rows (3 × 2 = 6) and inflates counts! Using `(SELECT DLOC AS city FROM DEPT UNION SELECT MLOC FROM MISSION)` with two correlated `COUNT(DISTINCT EID)` subqueries (or two pre-aggregated subqueries) avoids both fan-out and double-counting.',
  },
  {
    id: 'db-mcq-26',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'EXCEPT ALL Multiset Semantics',
    difficulty: 'hard',
    question:
      'Suppose Sally appears 4 times in Frequents(drinker, bar) and 1 time in Likes(drinker, beer), while Fred appears 1 time in Frequents and 3 times in Likes. What does this query output?',
    code: `(SELECT drinker FROM Frequents)
EXCEPT ALL
(SELECT drinker FROM Likes);`,
    options: [
      'Sally appears 3 times (4 - 1 = 3); Fred appears 0 times (max(1 - 3, 0) = 0)',
      'Sally appears 1 time; Fred appears 0 times',
      'Sally appears 3 times; Fred appears 2 times',
      'Neither Sally nor Fred appears because both exist in Likes',
    ],
    correctIndex: 0,
    explanation:
      'Bag difference (EXCEPT ALL) outputs each tuple max(nR - nS, 0) times! Plain EXCEPT (without ALL) uses set semantics and would output neither Sally nor Fred.',
  },
  {
    id: 'db-mcq-27',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Bag Relational Algebra Laws',
    difficulty: 'hard',
    question:
      'For bags R = {1, 2, 1, 1} and S = {1, 2, 1, 3}, what is R ∩ S, and which algebraic law FAILS for bags?',
    options: [
      'R ∩ S = {1, 1, 2}; idempotence of union (S ∪ S = S) FAILS on bags',
      'R ∩ S = {1, 2}; commutativity of union (R ∪ S = S ∪ R) FAILS on bags',
      'R ∩ S = {1, 1, 1, 2}; associativity of union FAILS on bags',
      'R ∩ S = {1, 1, 2, 3}; selection pushdown FAILS on bags',
    ],
    correctIndex: 0,
    explanation:
      'In bag intersection, each element appears min(nR, nS) times: 1 appears min(3,2)=2 times, 2 appears min(1,1)=1 time → {1,1,2}. In bag union, S ∪ S doubles every multiplicity (2n ≠ n), so idempotence fails while commutativity still holds.',
  },
  {
    id: 'db-mcq-28',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Extended Relational Algebra (γ, τ, δ)',
    difficulty: 'hard',
    question:
      'Given R(A, B, C) = {(4, NULL, 4), (1, 2, 3), (4, 5, 6), (1, 2, 5), (4, NULL, 2)}, what does γ_{A, B, AVG(C)->X}(R) return, and what data type does τ_L(R) return?',
    options: [
      '3 tuples: (1, 2, 4), (4, 5, 6), (4, NULL, 3) because NULLs form a distinct group; τ_L(R) is the ONLY operator returning a LIST (neither a set nor a bag)',
      '2 tuples: (1, 2, 4) and (4, 5, 6) because NULLs are discarded by γ; τ_L(R) returns a bag',
      '4 tuples: (1, 2, 4), (4, 5, 6), (4, NULL, 4), (4, NULL, 2) because NULL <> NULL; τ_L(R) returns a set',
      '3 tuples: (1, 2, 4), (4, 5, 6), (4, NULL, NULL); τ_L(R) returns a set',
    ],
    correctIndex: 0,
    explanation:
      'Exact example from relationalAlgebra.pdf! In γ (and SQL GROUP BY), all NULLs in grouping columns collapse into ONE distinct NULL group ((4, NULL, 4) and (4, NULL, 2) average to 3). And τ (sorting) is the ONLY operator producing a LIST.',
  },
  {
    id: 'db-mcq-29',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Relational Algebra Precedence & Self-Join',
    difficulty: 'medium',
    question:
      'What is the operator precedence in Relational Algebra (highest to lowest), and how is a Theta-Join R ⋈_C S formally defined?',
    options: [
      '[σ, π, ρ] > [×, ⋈] > ∩ > [∪, −], and R ⋈_C S := σ_C(R × S)',
      '[∪, −] > ∩ > [×, ⋈] > [σ, π, ρ], and R ⋈_C S := π_C(R × S)',
      '[×, ⋈] > [σ, π, ρ] > [∪, −] > ∩, and R ⋈_C S := R ∩ σ_C(S)',
      'All operators have equal left-to-right precedence, and R ⋈_C S := ρ_C(R × S)',
    ],
    correctIndex: 0,
    explanation:
      'Unary operators [σ, π, ρ] bind tightest, followed by products/joins [×, ⋈], then intersection ∩, and finally union/difference [∪, −]. Theta-join is defined as selection σ_C over Cartesian product R × S.',
  },
  {
    id: 'db-mcq-30',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'SQL Logical Execution Order & Aliases',
    difficulty: 'medium',
    question: 'Why does the following SQL query fail in standard SQL?',
    code: `SELECT ENAME, SAL + COALESCE(COMM, 0) AS total_sal
FROM EMP
WHERE total_sal > 2000
ORDER BY total_sal DESC;`,
    options: [
      'Because WHERE executes BEFORE SELECT, so the column alias total_sal does not exist yet when WHERE is evaluated (unlike ORDER BY, which executes AFTER SELECT)',
      'Because ORDER BY cannot reference a column alias',
      'Because COALESCE cannot be used inside a SELECT arithmetic expression',
      'Because AS is optional and forbidden before ORDER BY',
    ],
    correctIndex: 0,
    explanation:
      'Logical execution order is FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY. Aliases created in SELECT are invisible in WHERE (must repeat SAL + COALESCE(COMM, 0) > 2000 or wrap in a derived table) but visible in ORDER BY.',
  },
  {
    id: 'db-mcq-31',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Manager Definition Trap (company.sql)',
    difficulty: 'hard',
    question:
      'In company.sql, KING has JOB = \'PRESIDENT\' and manages JONES, BLAKE, CLARK, and SMITH (MGR = 7839). Lab 2 defines a manager as "an employee listed in the MGR column". Which query finds EVERY manager\'s name and the exact number of employees they directly manage?',
    options: [
      `SELECT m.ENAME, COUNT(e.EID) AS managed_count
FROM EMP m JOIN EMP e ON e.MGR = m.EID
GROUP BY m.EID, m.ENAME;`,
      `SELECT ENAME, COUNT(*) FROM EMP
WHERE JOB = 'MANAGER'
GROUP BY EID, ENAME;`,
      `SELECT e.ENAME, COUNT(m.EID)
FROM EMP e JOIN EMP m ON e.MGR = m.EID
GROUP BY e.EID, e.ENAME;`,
      `SELECT m.ENAME, COUNT(e.EID)
FROM EMP m LEFT JOIN EMP e ON e.MGR = m.EID
GROUP BY m.ENAME;`,
    ],
    correctIndex: 0,
    explanation:
      'Option A joins each manager m to their subordinates e (e.MGR = m.EID), groups by (m.EID, m.ENAME) (avoiding the two-SMITH homonym bug!), and includes KING (PRESIDENT) as well as SCOTT/FORD who manage clerks! Option B misses KING/SCOTT/FORD and only counts 1 per row; Option C swaps employee and manager; Option D includes non-managers with count 0 AND merges both SMITHs.',
  },
  {
    id: 'db-mcq-32',
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    topic: 'Scalar Subquery Subtraction (Revision TP noté Q3)',
    difficulty: 'hard',
    question:
      'How do you compute in a single SQL query the difference between the average ordered quantity of USA customers and that of France customers (returning 1 scalar row)?',
    options: [
      `SELECT
  (SELECT AVG(o.quantity) FROM customers c JOIN orders o ON c.cid = o.cid WHERE c.residence = 'USA')
- (SELECT AVG(o.quantity) FROM customers c JOIN orders o ON c.cid = o.cid WHERE c.residence = 'France')
AS difference;`,
      `SELECT AVG(o.quantity) - AVG(o.quantity) AS difference
FROM customers c JOIN orders o ON c.cid = o.cid
WHERE c.residence = 'USA' AND c.residence = 'France';`,
      `SELECT AVG(o1.quantity) - AVG(o2.quantity) AS difference
FROM orders o1 JOIN orders o2 ON o1.cid = o2.cid
JOIN customers c ON c.cid = o1.cid
WHERE c.residence IN ('USA', 'France');`,
      `SELECT AVG(o.quantity) FROM customers c JOIN orders o ON c.cid = o.cid WHERE c.residence = 'USA'
EXCEPT
SELECT AVG(o.quantity) FROM customers c JOIN orders o ON c.cid = o.cid WHERE c.residence = 'France';`,
    ],
    correctIndex: 0,
    explanation:
      'Exact pattern from Revision TP noté P1_Q3.sql! Subtracting two standalone scalar subqueries in SELECT cleanly yields one numeric difference. Option B\'s WHERE is impossible (contradiction); Option D uses set difference EXCEPT instead of arithmetic subtraction.',
  },

  // ==================== MODULE 03: CONSTRAINTS, ASSERTIONS & TRIGGERS ====================
  {
    id: 'db-mcq-33',
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    topic: 'CHECK Constraint & NULL Trap',
    difficulty: 'hard',
    question: 'Given this table definition in MySQL 8.4 / Standard SQL, what happens when you execute the INSERT?',
    code: `CREATE TABLE EmpRules (
  EID INT PRIMARY KEY,
  SAL DECIMAL(10, 2) CHECK (SAL > 0),
  MGR INT,
  CHECK (MGR IS NULL OR SAL < 7500)
);

INSERT INTO EmpRules (EID, SAL, MGR) VALUES (1, NULL, 7839);`,
    options: [
      'SUCCEEDS! Because (NULL > 0) and (FALSE OR NULL < 7500) both evaluate to UNKNOWN, and a CHECK constraint is violated ONLY when it evaluates to FALSE',
      'REJECTED by CHECK (SAL > 0) because NULL is not greater than 0',
      'REJECTED by CHECK (MGR IS NULL OR SAL < 7500) because MGR is not NULL',
      'REJECTED because SQL automatically adds NOT NULL to any column with a CHECK constraint',
    ],
    correctIndex: 0,
    explanation:
      'MEGA EXAM TRAP! Unlike WHERE (which requires TRUE), a CHECK constraint passes on BOTH TRUE and UNKNOWN — only FALSE triggers a rejection! If SAL must be present and positive, you MUST explicitly declare SAL DECIMAL(10,2) NOT NULL CHECK (SAL > 0).',
  },
  {
    id: 'db-mcq-34',
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    topic: 'Foreign Key Policies (Child vs Parent)',
    difficulty: 'hard',
    question:
      'Given Sells(bar, beer, price) with PRIMARY KEY (bar, beer) and FOREIGN KEY (beer) REFERENCES Beers(name) ON DELETE SET NULL ON UPDATE CASCADE, which statement is TRUE?',
    options: [
      'Deleting a referenced beer from Beers FAILS because ON DELETE SET NULL attempts to write NULL into Sells.beer, which is part of Sells\'s PRIMARY KEY! Meanwhile, inserting an unknown beer into Sells is ALWAYS rejected.',
      'Inserting an unknown beer into Sells automatically inserts that beer into Beers because of ON UPDATE CASCADE',
      'Deleting a referenced beer from Beers succeeds and sets Sells.beer to NULL',
      'Updating Beers.name sets Sells.beer to NULL because ON DELETE SET NULL overrides ON UPDATE CASCADE',
    ],
    correctIndex: 0,
    explanation:
      'ON DELETE and ON UPDATE are independent, and child inserts with missing parents are ALWAYS rejected. Crucially, SET NULL conflicts with PRIMARY KEY (bar, beer) because PK columns can never be NULL!',
  },
  {
    id: 'db-mcq-35',
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    topic: 'Attribute CHECK vs Foreign Key Timing',
    difficulty: 'hard',
    question:
      'Why does the SQL Standard declaration `beer CHAR(20) CHECK (beer IN (SELECT name FROM Beers))` NOT provide the same referential integrity guarantee as a FOREIGN KEY?',
    options: [
      'Because an attribute-based CHECK is evaluated ONLY on INSERT/UPDATE of Sells — it is NOT re-checked if a beer is later deleted or renamed in Beers!',
      'Because CHECK constraints are evaluated only once when the table is created',
      'Because CHECK rejects NULL values whereas FOREIGN KEY allows NULL values',
      'Because CHECK cannot use the IN operator in standard SQL',
    ],
    correctIndex: 0,
    explanation:
      'Attribute- and tuple-based CHECKs fire only upon INSERT/UPDATE of their own table (Sells). Deleting a beer from Beers leaves dangling rows in Sells without violating the CHECK!',
  },
  {
    id: 'db-mcq-36',
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    topic: 'AVG Invariant on DELETE & Transfer (Lab 3 Ex 4)',
    difficulty: 'hard',
    question:
      'Department 10 has two employees earning 4000 and 6000 (average = 5000). To enforce "per-department average salary <= 5000" using MySQL triggers on EMP, which set of trigger events is NECESSARY AND SUFFICIENT?',
    options: [
      'BEFORE INSERT (check NEW.DID), BEFORE UPDATE (check BOTH NEW.DID and OLD.DID when DID changes!), AND BEFORE DELETE (check OLD.DID — deleting 4000 raises the average to 6000!)',
      'BEFORE INSERT and BEFORE UPDATE on NEW.DID only — deleting an employee can never raise an average',
      'AFTER INSERT only — averages only increase when new salaries are added',
      'A single table-level CHECK (AVG(SAL) <= 5000) in CREATE TABLE EMP',
    ],
    correctIndex: 0,
    explanation:
      'Deleting a below-average salary (4000 from {4000, 6000}) RAISES the average to 6000! Likewise, transferring a low-paid employee from OLD.DID to NEW.DID can push OLD.DID over 5000. You MUST cover INSERT, UPDATE (both OLD.DID and NEW.DID), AND DELETE!',
  },
  {
    id: 'db-mcq-37',
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    topic: 'Minimal Checking of CREATE ASSERTION',
    difficulty: 'medium',
    question: 'Consider the SQL assertion below. Which database modification can NEVER violate FewBar?',
    code: `CREATE ASSERTION FewBar CHECK (
  (SELECT COUNT(*) FROM Bars) <= (SELECT COUNT(*) FROM Drinkers)
);`,
    options: [
      'INSERT INTO Drinkers (and DELETE FROM Bars, or any change to Beers)',
      'INSERT INTO Bars',
      'DELETE FROM Drinkers',
      'DELETE FROM Drinkers followed by INSERT INTO Bars',
    ],
    correctIndex: 0,
    explanation:
      'FewBar requires |Bars| <= |Drinkers|. Only operations that INCREASE |Bars| (INSERT INTO Bars) or DECREASE |Drinkers| (DELETE FROM Drinkers) can violate it. Inserting a drinker or deleting a bar can only make the inequality safer!',
  },
  {
    id: 'db-mcq-38',
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    topic: 'MySQL Trigger Limitations & NULL-Safe <=>',
    difficulty: 'hard',
    question:
      'In Lab 3 Ex 7 (SALHIST audit trail), why does the AFTER UPDATE trigger on EMP write `IF NOT (NEW.SAL <=> OLD.SAL)` instead of `IF NEW.SAL <> OLD.SAL`, and why must SALHIST NOT have ON DELETE CASCADE to EMP?',
    options: [
      'Because `<>` yields UNKNOWN if either OLD.SAL or NEW.SAL is NULL (missing transitions to/from NULL), whereas `<=>` is NULL-safe; and ON DELETE CASCADE would wipe out the departed employee\'s entire salary history!',
      'Because MySQL forbids `<>` inside triggers, and ON DELETE CASCADE would fire an infinite loop',
      'Because `<=>` compares salary strings case-sensitively, and ON DELETE CASCADE is unsupported in InnoDB',
      'Because `AFTER UPDATE` does not have access to OLD.SAL without `<=>`',
    ],
    correctIndex: 0,
    explanation:
      'MySQL\'s `<=>` is the NULL-safe equality operator: `NULL <=> 5000` is FALSE so `NOT (NULL <=> 5000)` is TRUE (logging the change), whereas `NULL <> 5000` is UNKNOWN (silently skipped by IF!). And keeping history after an employee leaves forbids ON DELETE CASCADE.',
  },
  {
    id: 'db-mcq-39',
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    topic: 'MySQL Trigger Timing & FK Cascade Trap',
    difficulty: 'hard',
    question: 'Which statement about triggers in MySQL is TRUE?',
    options: [
      'AFTER triggers execute immediately after the row modification inside the SAME transaction (rolled back on ROLLBACK), and native FK ON DELETE CASCADE operations do NOT fire triggers on the child table',
      'AFTER triggers execute only after the user issues COMMIT',
      'You can modify NEW.ENAME = UPPER(NEW.ENAME) inside an AFTER INSERT trigger',
      'MySQL supports FOR EACH STATEMENT triggers and INSTEAD OF triggers on views',
    ],
    correctIndex: 0,
    explanation:
      'Crucial MySQL facts: (1) AFTER runs inside the transaction (NOT after COMMIT); (2) SET NEW.col is allowed ONLY in BEFORE triggers; (3) MySQL has FOR EACH ROW only (no FOR EACH STATEMENT, no INSTEAD OF); (4) InnoDB native FK cascades do NOT invoke child triggers!',
  },
  {
    id: 'db-mcq-40',
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    topic: 'Emulating PK on UPDATE with Triggers (Lab 3 Ex 1)',
    difficulty: 'hard',
    question:
      'You are emulating PRIMARY KEY (A) on R(A, B) with MySQL triggers. Why is this BEFORE UPDATE trigger BUGGY when executing `UPDATE R SET B = 99 WHERE A = 1;`?',
    code: `CREATE TRIGGER pk_upd BEFORE UPDATE ON R FOR EACH ROW
BEGIN
  IF NEW.A IS NULL OR EXISTS (SELECT 1 FROM R WHERE A = NEW.A) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PK violation';
  END IF;
END;`,
    options: [
      'It falsely rejects updating B even when A did NOT change (NEW.A = OLD.A = 1), because EXISTS finds the current row itself! You must only check EXISTS when NOT (NEW.A <=> OLD.A).',
      'It fails because BEFORE UPDATE cannot read OLD.A',
      'It fails because DELETE can also violate a primary key',
      'It is completely bug-free because EXISTS excludes the row currently being updated',
    ],
    correctIndex: 0,
    explanation:
      'When updating B without changing A, NEW.A equals OLD.A, which already exists in R — so `EXISTS (SELECT 1 FROM R WHERE A = NEW.A)` matches the row itself and wrongly aborts! Guard the duplicate check with `IF NEW.A <> OLD.A THEN ...`.',
  },

  // ==================== MODULE 04: TRANSACTIONS, ISOLATION LEVELS, DEADLOCKS & JDBC ====================
  {
    id: 'db-mcq-41',
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    topic: 'Isolation Level as Personal Choice',
    difficulty: 'hard',
    question:
      'Session 1 runs at SERIALIZABLE and executes `UPDATE products SET price = 999 WHERE pid = 1;` (without committing). Session 2 runs at READ UNCOMMITTED and runs `SELECT price FROM products WHERE pid = 1;`. What does Session 2 see?',
    options: [
      '999 (Dirty Read!) — because isolation level is a PERSONAL choice governing only what YOUR transaction sees; Session 2 must raise its own isolation level to at least READ COMMITTED to block dirty reads',
      '5.00 (old committed price) — because Session 1\'s SERIALIZABLE protects its uncommitted writes from everyone',
      'Session 2 blocks indefinitely until Session 1 commits or rolls back',
      'MySQL Error 1213 (Deadlock)',
    ],
    correctIndex: 0,
    explanation:
      'Directly from Course 4 slide 35 & Lab 4 Task 4! Your isolation level controls ONLY how YOU view the database. If Session 1 is SERIALIZABLE but Session 2 is READ UNCOMMITTED, Session 2 still sees Session 1\'s uncommitted writes!',
  },
  {
    id: 'db-mcq-42',
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    topic: 'Sally & Joe Interleaving Under Isolation Levels',
    difficulty: 'hard',
    question:
      'Joe\'s Bar sells Bud ($2.50) and Miller ($3.00). Sally runs T1: (max) SELECT MAX(price) then (min) SELECT MIN(price). Joe runs T2: (del) DELETE Joe\'s beers, (ins) INSERT Heineken ($3.50), COMMIT. Under SQL Standard REPEATABLE READ for Sally, with interleaving (max)(del)(ins)(COMMIT)(min), what can Sally legally observe?',
    options: [
      '(max) = 3.00 and (min) = 2.50 (she MUST still see 2.50 and 3.00 from her earlier read, even though under the SQL standard she could also see the phantom 3.50)',
      '(max) = 3.00 and (min) = 3.50 (MAX < MIN)',
      '(max) = 3.50 and (min) = 2.50',
      'Sally is guaranteed never to see Heineken ($3.50) in the SQL standard definition of REPEATABLE READ',
    ],
    correctIndex: 0,
    explanation:
      'Exact example from Transactions.pdf slide 38! Under SQL Standard REPEATABLE READ, any row read once must remain visible on subsequent reads (so 2.50 and 3.00 are still seen → MIN = 2.50, preventing MAX < MIN), whereas newly inserted phantoms (3.50) ARE allowed in the SQL standard definition (though 3.50 does not change MIN(2.50, 3.00, 3.50)).',
  },
  {
    id: 'db-mcq-43',
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    topic: 'Implicit Commit & Implicit Rollback',
    difficulty: 'hard',
    question:
      'With autocommit = 0, you run the sequence below and then close your MySQL connection abruptly. What is permanently stored in DEPT?',
    code: `START TRANSACTION;
INSERT INTO DEPT VALUES (50, 'AI', 'PARIS');
CREATE TABLE TempAudit (id INT);
INSERT INTO DEPT VALUES (60, 'CLOUD', 'LYON');
-- Client crashes / disconnects here without COMMIT`,
    options: [
      'DEPT 50 (\'AI\') IS permanently committed (because CREATE TABLE triggered an IMPLICIT COMMIT!), while DEPT 60 (\'CLOUD\') is rolled back by the abrupt disconnect',
      'Neither DEPT 50 nor DEPT 60 is stored because no explicit COMMIT was ever executed',
      'Both DEPT 50 and DEPT 60 are stored because DDL disables rollback for the session',
      'DEPT 60 is stored but DEPT 50 is rolled back',
    ],
    correctIndex: 0,
    explanation:
      'DEADLY TRANSACTION TRAP! Issuing any DDL statement (CREATE/ALTER/DROP TABLE) or a new START TRANSACTION triggers an IMPLICIT COMMIT of the current transaction! So DEPT 50 is committed right at CREATE TABLE, whereas DEPT 60 is rolled back when the connection dies.',
  },
  {
    id: 'db-mcq-44',
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    topic: 'Dirty vs Non-Repeatable vs Phantom Read',
    difficulty: 'medium',
    question:
      'T1 runs `SELECT * FROM Accounts WHERE Balance > 1000;` (gets 2 rows). Concurrently, T2 runs `INSERT INTO Accounts VALUES (5, 2000); COMMIT;`. T1 re-runs the exact same query and gets 3 rows. Which phenomenon occurred, and what is the LOWEST SQL standard isolation level that prevents it?',
    options: [
      'Phantom Read — prevented only by SERIALIZABLE (in the SQL standard)',
      'Non-Repeatable (Fuzzy) Read — prevented by REPEATABLE READ',
      'Dirty Read — prevented by READ COMMITTED',
      'Lost Update — prevented by READ UNCOMMITTED',
    ],
    correctIndex: 0,
    explanation:
      'Because T2 inserted a NEW committed row matching T1\'s range predicate, changing the set/count of rows returned, this is a Phantom Read. In the SQL standard table, only SERIALIZABLE guarantees prevention of phantom reads.',
  },
  {
    id: 'db-mcq-45',
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    topic: 'Deadlock & Prevention (Revision TP noté P3-T2)',
    difficulty: 'hard',
    question:
      'In Revision TP noté P3-T2, Session 1 updates pid=1 then tries to update pid=2; simultaneously Session 2 updates pid=2 then tries to update pid=1. What happens in InnoDB and how do you eliminate the deadlock?',
    options: [
      'MySQL detects the lock cycle and aborts one transaction with Error 1213 (Deadlock found); prevent it by enforcing a consistent global lock order (both transactions ALWAYS update pid=1 before pid=2)',
      'Both sessions hang forever until the MySQL server is restarted; prevent it by switching to READ UNCOMMITTED',
      'MySQL automatically merges both transactions into one; prevent it by enabling autocommit',
      'MySQL converts the updates into optimistic writes without locking',
    ],
    correctIndex: 0,
    explanation:
      'Opposite lock acquisition orders create a circular wait (Error 1213). Acquiring locks in a fixed global order (pid=1 then pid=2 in both sessions) guarantees Session 2 simply waits cleanly until Session 1 commits — no cycle can ever form.',
  },
  {
    id: 'db-mcq-46',
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    topic: 'JDBC Transaction Control Rules',
    difficulty: 'medium',
    question:
      'According to Course 4 & Lab 4, which Java JDBC pattern is CORRECT for running a SERIALIZABLE transaction?',
    options: [
      'Call conn.setAutoCommit(false), conn.setTransactionIsolation(Connection.TRANSACTION_SERIALIZABLE), execute DML, call conn.commit(), and call conn.rollback() inside catch (SQLException)',
      'Execute "START TRANSACTION", "SET TRANSACTION ISOLATION LEVEL SERIALIZABLE", and "COMMIT" via stmt.executeUpdate()',
      'Leave autocommit = true and call conn.rollback() in catch (SQLException)',
      'Call conn.setTransactionIsolation(...) AFTER the first SELECT statement so JDBC knows which tables are locked',
    ],
    correctIndex: 0,
    explanation:
      'Course 4 slides 44–46 explicitly forbid executing START TRANSACTION, SET TRANSACTION ISOLATION LEVEL, COMMIT, or ROLLBACK through execute/executeUpdate in JDBC — always use the Connection methods and rollback on SQLException. Also, isolation level MUST be set before the first statement!',
  },
  {
    id: 'db-mcq-47',
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    topic: 'ACID Properties & SERIALIZABLE Nuance',
    difficulty: 'medium',
    question: 'Which statement accurately summarizes ACID and SERIALIZABLE from Course 4?',
    options: [
      'Atomicity handles crashes, Isolation handles concurrency, Consistency is ensured by the programmer, and SERIALIZABLE is stronger than merely avoiding the 3 read phenomena (it guarantees serial equivalence)',
      'Consistency is automatically guaranteed by the DBMS without programmer involvement, and Isolation handles power failures',
      'SERIALIZABLE is strictly identical to forbidding Dirty, Fuzzy, and Phantom reads and nothing more',
      'Every DBMS uses SERIALIZABLE as its default isolation level for maximum performance',
    ],
    correctIndex: 0,
    explanation:
      'Exact takeaways from Transactions.pdf slides 9, 31, and 42! DBMS defaults are lower than SERIALIZABLE (e.g., MySQL InnoDB defaults to REPEATABLE READ) because SERIALIZABLE degrades concurrency.',
  },

  // ==================== MODULE 05: SQL/PSM (STORED PROCEDURES, FUNCTIONS & CURSORS) ====================
  {
    id: 'db-mcq-48',
    chapterId: '05.db-sql-psm-procedures',
    chapterNumber: 5,
    topic: 'MySQL Cursor Loop Double-Processing Bug',
    difficulty: 'hard',
    question:
      'There are 4 departments in DEPT. Look closely at this MySQL cursor loop — what bug will happen when it runs?',
    code: `OPEN dept_cursor;
get_dept: LOOP
  FETCH dept_cursor INTO v_dname;
  INSERT INTO Temp_Dept VALUES (v_dname);
  IF v_finished = 1 THEN LEAVE get_dept; END IF;
END LOOP;
CLOSE dept_cursor;`,
    options: [
      'The 4th (last) department is inserted TWICE (5 rows total!) because on the 5th FETCH, NOT FOUND sets v_finished = 1 without overwriting v_dname, and INSERT runs BEFORE the IF check!',
      'Only 3 departments are inserted (the last one is skipped)',
      'It causes an infinite loop',
      'It works perfectly and inserts all 4 departments once',
    ],
    correctIndex: 0,
    explanation:
      'CLASSIC CURSOR BUG! When FETCH hits the end of the cursor, the NOT FOUND handler sets v_finished = 1 while v_dname retains its previous value. You MUST check `IF v_finished = 1 THEN LEAVE get_dept; END IF;` IMMEDIATELY after FETCH and BEFORE processing!',
  },
  {
    id: 'db-mcq-49',
    chapterId: '05.db-sql-psm-procedures',
    chapterNumber: 5,
    topic: 'SQL/PSM Standard RETURN & Declaration Order',
    difficulty: 'hard',
    question:
      'Which statement accurately describes BOTH (1) the SQL/PSM standard RETURN statement and (2) MySQL\'s BEGIN...END declaration order?',
    options: [
      'In standard SQL/PSM, RETURN <expr> sets the return value WITHOUT immediately terminating execution; in MySQL BEGIN...END, declarations MUST appear in strict order: 1) Variables → 2) Cursors → 3) Handlers',
      'In standard SQL/PSM, RETURN immediately exits the function; in MySQL, handlers must be declared before local variables',
      'In standard SQL/PSM, procedures use RETURN to pass back values; in MySQL, cursors must be declared before variables',
      'Standard SQL/PSM allows standalone SELECT-FROM-WHERE queries anywhere inside a function body',
    ],
    correctIndex: 0,
    explanation:
      'Two signature C5/Lab 5 exam traps! Course 5 slide 8 highlights that PSM\'s RETURN sets the return value without terminating execution (unlike C). And MySQL strictly enforces Variables → Cursors → Handlers inside BEGIN...END.',
  },
  {
    id: 'db-mcq-50',
    chapterId: '05.db-sql-psm-procedures',
    chapterNumber: 5,
    topic: 'SQLSTATE Codes & PSM Parameters',
    difficulty: 'medium',
    question:
      'In SQL/PSM, what is the parameter declaration order, what does SQLSTATE \'02000\' indicate, and how is a stored procedure vs stored function invoked?',
    options: [
      '(mode name type) e.g. IN b CHAR(20); SQLSTATE \'02000\' means "no tuple found"; procedures use CALL proc(...), whereas functions are used directly inside SQL expressions',
      '(name mode type) e.g. b IN CHAR(20); SQLSTATE \'02000\' means "everything OK"; both procedures and functions use CALL',
      '(type name mode); SQLSTATE \'02000\' means "user-defined SIGNAL error"; procedures use EXEC',
      '(mode type name); SQLSTATE \'02000\' means "deadlock detected"; functions use CALL',
    ],
    correctIndex: 0,
    explanation:
      'SQL/PSM uses (mode name type) with IN/OUT/INOUT; SQLSTATE \'00000\' = OK, \'02000\' = No tuple found (NOT FOUND), \'45000\' = user-defined error; procedures are called with CALL, functions inline in SQL expressions.',
  },
  {
    id: 'db-mcq-51',
    chapterId: '05.db-sql-psm-procedures',
    chapterNumber: 5,
    topic: 'MySQL Function on Empty Department (Lab 5 Ex 2)',
    difficulty: 'medium',
    question:
      'In Lab 5 Ex 2, `total_department_salary(40)` must return `0` when DEPT 40 has no employees. What happens if you write `SELECT SUM(SAL) INTO v_total FROM EMP WHERE DID = p_DID; RETURN v_total;` without COALESCE/IFNULL?',
    options: [
      'It returns NULL instead of 0, because SUM() over an empty set evaluates to NULL (unlike COUNT(), which returns 0)!',
      'It returns 0 automatically because SUM() of zero rows is 0',
      'It throws a NOT FOUND runtime error',
      'It returns the sum of all employees whose DID IS NULL',
    ],
    correctIndex: 0,
    explanation:
      'SUM/AVG/MIN/MAX over 0 matching rows return NULL, not 0! You must wrap it as `SELECT COALESCE(SUM(SAL), 0) INTO v_total ...` (or `IFNULL(SUM(SAL), 0)`).',
  },

  // ==================== MODULE 06: ORACLE PL/SQL ====================
  {
    id: 'db-mcq-52',
    chapterId: '06.db-oracle-plsql',
    chapterNumber: 6,
    topic: 'Oracle FK-Chain Trigger Restriction (Course 6 Slide 12–13)',
    difficulty: 'hard',
    question:
      'Suppose R.a is a FOREIGN KEY referencing S.b, and T.c is a FOREIGN KEY referencing S.b. According to Course 6, which tables are FORBIDDEN to be modified inside the action of an Oracle trigger defined on R?',
    options: [
      'R, S, AND T — Oracle forbids a trigger on R from modifying R itself OR any table linked to R by a chain of foreign-key constraints',
      'Only R itself — modifying S and T is always permitted',
      'Only R and S — T is allowed because T references S rather than R',
      'None — Oracle places no restrictions on which tables a trigger can modify',
    ],
    correctIndex: 0,
    explanation:
      'Exact example from plsql.pdf slides 12–13! Oracle is deliberately conservative to prevent infinite trigger cascades: in a trigger on R, neither R, nor S, nor T (linked via FK chain R → S ← T) may be modified.',
  },
  {
    id: 'db-mcq-53',
    chapterId: '06.db-oracle-plsql',
    chapterNumber: 6,
    topic: 'Oracle Trigger :NEW / :OLD Colon Rule',
    difficulty: 'hard',
    question: 'Spot the syntax error(s) in this Oracle PL/SQL trigger:',
    code: `CREATE OR REPLACE TRIGGER PriceTrig
AFTER UPDATE OF price ON Sells
FOR EACH ROW
WHEN (:NEW.price > :OLD.price + 1.00)
BEGIN
  INSERT INTO RipoffBars(bar) VALUES (NEW.bar);
END;
/`,
    options: [
      'The colons are BACKWARDS! Oracle forbids colons in WHEN (must be `WHEN (NEW.price > OLD.price + 1.00)`), and REQUIRES a colon inside the PL/SQL action body (`VALUES (:NEW.bar)`).',
      'Oracle requires a REFERENCING NEW ROW AS NEW clause before FOR EACH ROW',
      'Oracle triggers must end with DELIMITER ; instead of /',
      'There are no errors — colons are optional in both WHEN and BEGIN...END',
    ],
    correctIndex: 0,
    explanation:
      'Course 6 slide 5 favorite trap! In Oracle triggers: NO colon in the `WHEN (...)` condition (`NEW.price`), YES colon inside the PL/SQL action body (`:NEW.bar`).',
  },
  {
    id: 'db-mcq-54',
    chapterId: '06.db-oracle-plsql',
    chapterNumber: 6,
    topic: 'Translating SQL/PSM to Oracle PL/SQL',
    difficulty: 'hard',
    question: 'Which Oracle PL/SQL procedure definition is 100% syntactically VALID?',
    options: [
      `CREATE OR REPLACE PROCEDURE JoeMenu (
  b IN Sells.beer%TYPE,
  p IN Sells.price%TYPE
) AS
  v_bar Sells.bar%TYPE;
BEGIN
  v_bar := 'Joe''s Bar';
  INSERT INTO Sells VALUES (v_bar, b, p);
END;
/`,
      `CREATE OR REPLACE PROCEDURE JoeMenu (
  IN b Sells.beer%TYPE,
  IN p Sells.price%TYPE
)
  DECLARE v_bar Sells.bar%TYPE;
BEGIN
  SET v_bar = 'Joe''s Bar';
  INSERT INTO Sells VALUES (v_bar, b, p);
END;
/`,
      `CREATE OR REPLACE PROCEDURE JoeMenu (
  b INOUT Sells.beer%TYPE,
  p IN Sells.price%TYPE
) AS
BEGIN
  IF p < 2 THEN p := 2;
  ELSEIF p > 10 THEN p := 10;
  END IF;
END;
/`,
      `CREATE OR REPLACE PROCEDURE JoeGouge AS
  DECLARE c CURSOR FOR SELECT beer, price FROM Sells;
  bp c%ROWTYPE;
BEGIN
  OPEN c;
  LOOP
    FETCH c INTO bp;
    IF c%NOTFOUND THEN LEAVE; END IF;
  END LOOP;
  CLOSE c;
END;
/`,
    ],
    correctIndex: 0,
    explanation:
      'Option A gets EVERY Oracle PL/SQL rule right: (name mode type), AS keyword, no DECLARE before local vars inside stored proc, `:=` assignment, trailing `/`. Option B uses MySQL/PSM param order, DECLARE, and SET =; Option C uses `INOUT` (must be `IN OUT`) and `ELSEIF` (must be `ELSIF`); Option D uses PSM cursor syntax and `LEAVE` instead of `CURSOR c IS ...` and `EXIT WHEN c%NOTFOUND;`.',
  },
  {
    id: 'db-mcq-55',
    chapterId: '06.db-oracle-plsql',
    chapterNumber: 6,
    topic: 'Oracle PL/SQL %ROWTYPE & Cursor Loop',
    difficulty: 'hard',
    question:
      'In Oracle PL/SQL, which cursor declaration and exit statement pair correctly iterates over `Sells` using a tuple-valued variable `bp`?',
    options: [
      'CURSOR c IS SELECT beer, price FROM Sells WHERE bar = \'Joe\'\'s Bar\';  bp c%ROWTYPE;  ...  FETCH c INTO bp;  EXIT WHEN c%NOTFOUND;',
      'DECLARE c CURSOR FOR SELECT beer, price FROM Sells WHERE bar = \'Joe\'\'s Bar\';  bp c%TYPE;  ...  FETCH c INTO bp;  EXIT WHEN c%NOTFOUND;',
      'CURSOR c IS SELECT beer, price FROM Sells WHERE bar = \'Joe\'\'s Bar\';  bp Sells%TYPE;  ...  FETCH c INTO bp;  LEAVE WHEN SQLSTATE = \'02000\';',
      'CURSOR c AS SELECT beer, price FROM Sells WHERE bar = \'Joe\'\'s Bar\';  bp c%ROWTYPE;  ...  FETCH c INTO bp.beer;  EXIT WHEN bp IS NULL;',
    ],
    correctIndex: 0,
    explanation:
      'Oracle PL/SQL declares cursors with `CURSOR c IS <query>;`, anchors a tuple record to a cursor or table with `bp c%ROWTYPE;` (NOT `%TYPE`, which is for single columns!), fetches the whole row via `FETCH c INTO bp;`, and exits with `EXIT WHEN c%NOTFOUND;`.',
  },
];

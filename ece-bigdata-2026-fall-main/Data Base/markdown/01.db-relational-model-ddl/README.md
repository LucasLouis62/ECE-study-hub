---
duration: 45 min
sourcePdf: C1/C1.pdf
---

# Module 01: The Relational Model, DDL, Keys, Views & Database Modification

> Based on Course 1 (*The Relational Model of Data and Database Modification*, Jeffrey D. Ullman) and Revision Sheet 01.

## 1. Foundations of the Relational Model

A **data model** consists of three components:
1. **Mathematical representation of data** (relational model = tables; semistructured model = trees/graphs).
2. **Operations on data** (queries and modifications).
3. **Constraints** (rules the DBMS must enforce).

### Core Vocabulary

| Term | Meaning | Example |
| :--- | :--- | :--- |
| **Relation** | A table representing a set of tuples | `Beers`, `Student` |
| **Attribute** | A column header with a name and domain/type | `name`, `manf`, `student_ID` |
| **Tuple** | A row in the relation | `('Bud Lite', 'Anheuser-Busch')` |
| **Relation Schema** | Relation name + attribute list (+ optional types/constraints) | `Beers(name: string, manf: string)` |
| **Relation Instance** | Current set of tuples stored in the relation (changes over time) | Current rows in `Beers` |
| **Database Schema / Instance** | Set of all relation schemas / set of all relation instances | All 6 tables of the Beers DB |

> **Exam Nuance:** In the mathematical relational model, a relation is a **set** (no duplicates, unordered). In SQL, a table without a key constraint is a **bag (multiset)** and row display order is never guaranteed without `ORDER BY`.

### Running Course Schema (Beers DB)

```text
Beers(name, manf)
Bars(name, addr, license)
Drinkers(name, addr, phone)
Likes(#drinker, #beer)
Sells(#bar, #beer, price)
Frequents(#drinker, #bar)
```
*(Underlined = Primary Key; `#` = Foreign Key)*

---

## 2. SQL DDL vs DML & Data Types

- **DDL (Data Definition Language)** defines or changes **schema**: `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`, `CREATE VIEW`, `DROP VIEW`.
- **DML (Data Manipulation Language)** reads or changes **instance**: `SELECT`, `INSERT`, `UPDATE`, `DELETE`.

### Common SQL Data Types

| Type | Description | Notes / Examples |
| :--- | :--- | :--- |
| `INT` / `INTEGER` | Exact integer | Synonyms |
| `REAL` / `FLOAT` | Approximate floating-point number | Synonyms |
| `DECIMAL(n, p)` | Exact base-10 number: `n` total digits, `p` after decimal | `DECIMAL(4,2)` holds `12.34`, **not** `123.45` |
| `CHAR(n)` | Fixed-length string of exactly `n` characters | Padded with spaces |
| `VARCHAR(n)` | Variable-length string up to `n` characters | Compact storage |
| `DATE` / `TIME` / `DATETIME` | Temporal literals | `DATE '2007-09-30'`, `TIME '15:30:02.5'` |
| `BOOLEAN` | Logical truth value | `TRUE` / `FALSE` |
| `BLOB` / `CLOB` | Binary / Character Large Object | Audio/images vs long text contracts |

- **String escaping:** SQL strings use single quotes. Double a single quote inside a string: `'Joe''s Bar'`.
- **`NULL` value:** Represents either a **missing/unknown value** (unknown address) or an **inapplicable attribute** (spouse of an unmarried person). `NULL` is NOT `0` and NOT `''`.

### Table Creation & Schema Modification

```sql
CREATE TABLE Sells (
  bar   CHAR(20),
  beer  VARCHAR(20),
  price DECIMAL(4,2)
);

-- Modify schema without recreating the table
ALTER TABLE Bars ADD phone CHAR(16) DEFAULT 'unlisted';
ALTER TABLE Bars DROP license;

-- Delete both data AND structure
DROP TABLE Sells;
```

---

## 3. Primary Key, Unique, Foreign Key & Attribute Constraints

### Key Constraints: `PRIMARY KEY` vs `UNIQUE`

| Property | `PRIMARY KEY` | `UNIQUE` |
| :--- | :--- | :--- |
| Count per table | **At most ONE** per relation | **Several** allowed per relation |
| `NULL` values | **Strictly forbidden** in any PK attribute | **Allowed** (standard SQL allows multiple `NULL` rows) |
| Composite keys | `PRIMARY KEY (bar, beer)` (uniqueness of the **pair**, not each column alone) | `UNIQUE (col1, col2)` |
| Automatic Index | DBMS-dependent (commonly auto-indexed) | DBMS-dependent |

### Foreign Key (Referential Integrity)

Values appearing in FK attributes of child relation `R` (when non-NULL) must appear together in the referenced attributes of parent relation `S`.
- **Mandatory rule:** Referenced columns in `S` **must** be declared `PRIMARY KEY` or `UNIQUE`.
- **Two declaration forms:**

```sql
-- 1) Inline (single-attribute FK)
CREATE TABLE Sells (
  bar   CHAR(20),
  beer  CHAR(20) REFERENCES Beers(name),
  price REAL
);

-- 2) Table-level schema element (required for composite FKs, supports named constraints)
CREATE TABLE Sells (
  bar   CHAR(20),
  beer  CHAR(20),
  price REAL,
  CONSTRAINT pk_sells PRIMARY KEY (bar, beer),
  CONSTRAINT fk_sells_beer FOREIGN KEY (beer) REFERENCES Beers(name)
);
```

### `NOT NULL` and `DEFAULT`

```sql
CREATE TABLE Drinkers (
  name  CHAR(30) PRIMARY KEY,
  addr  CHAR(50) DEFAULT '123 Sesame St.',
  phone CHAR(16)
);

INSERT INTO Drinkers(name) VALUES ('Sally');
-- Result: ('Sally', '123 Sesame St.', NULL)
-- Note: Inserting an explicit NULL overrides DEFAULT and stores NULL!
```

### Dependency Order for Scripts

- **CREATE / INSERT order:** Parents first (`Student`, `Course`), then children (`Enrollment`).
- **DROP / DELETE order:** Children first (`Enrollment`) + dependent views, then parents (`Student`, `Course`).
- **Cyclic FKs:** Cannot be satisfied by creation order alone — create tables first, then add FKs with `ALTER TABLE ... ADD CONSTRAINT`.

---

## 4. Views (Virtual Tables)

A **view** is a virtual relation defined by a `SELECT` query (as opposed to a stored **base table**):

```sql
CREATE VIEW CanDrink AS
SELECT drinker, beer
FROM Frequents, Sells
WHERE Frequents.bar = Sells.bar;

SELECT beer FROM CanDrink WHERE drinker = 'Sally';
```

- **How the DBMS executes a view query:** It translates the view into relational algebra and **splices** it into the outer query's expression tree. The optimizer can push selections (`drinker = 'Sally'`) down to `Frequents` **before** joining with `Sells`.
- **Updating through views:** Only limited views (e.g., simple single-table views without joins/aggregates/DISTINCT) are updatable depending on the DBMS (e.g., PostgreSQL allows simple view updates; SQLite disallows direct writes on ordinary views).
- **`DROP VIEW`** removes the view definition only — base tables and data remain untouched.

---

## 5. Database Modifications (DML)

### `INSERT`

```sql
-- Single tuple (positional or named columns)
INSERT INTO Likes VALUES ('Sally', 'Bud');
INSERT INTO Likes(beer, drinker) VALUES ('Bud', 'Sally');

-- Bulk insert from a subquery
INSERT INTO PotBuddies (
  SELECT DISTINCT d2.drinker
  FROM Frequents d1, Frequents d2
  WHERE d1.drinker = 'Sally'
    AND d2.drinker <> 'Sally'
    AND d1.bar = d2.bar
);
```

### `DELETE` & Two-Stage Deletion Semantics (Exam Trap!)

```sql
DELETE FROM Likes WHERE drinker = 'Sally' AND beer = 'Bud';
DELETE FROM Likes; -- Empties all rows (keeps table schema, unlike DROP TABLE!)
```

**Killer Exam Question:** Delete all beers for which there is another beer by the same manufacturer:
```sql
DELETE FROM Beers b
WHERE EXISTS (
  SELECT name FROM Beers
  WHERE manf = b.manf AND name <> b.name
);
```
If Anheuser-Busch makes **only** `Bud` and `Bud Lite`, are **both** deleted?
**YES!** SQL `DELETE` executes in **two stages**:
1. **Mark** every tuple whose `WHERE` condition evaluates to `TRUE` against the initial snapshot (both `Bud` and `Bud Lite` have a peer, so both are marked).
2. **Delete** all marked tuples together (it does NOT delete row-by-row mutating visibility mid-statement).

### `UPDATE`

```sql
UPDATE Drinkers SET phone = '555-1212' WHERE name = 'Fred';
UPDATE Sells SET price = 4.00 WHERE price > 4.00;
```
Omitting `WHERE` updates **every row** in the table.

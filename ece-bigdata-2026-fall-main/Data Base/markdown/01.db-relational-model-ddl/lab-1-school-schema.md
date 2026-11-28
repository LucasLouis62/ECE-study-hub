---
duration: 40 min
sourcePdf: Lab 1/LAB1-sujet.pdf
---

# Lab 1: Creating a School Database, Constraints & Views

> Based on `Lab 1/LAB1-sujet.pdf` and Revision Sheet 01.

## 1. Comparing the Two Relational Models

### Model A (Natural Name Keys)
- `Student(Fname, Sname, school_year)` — PK: `(Fname, Sname)`
- `Course(name, school_year, duration)` — PK: `name`
- `Enrollment(#Fname, #Sname, #course_name, final_grade)` — PK: `(Fname, Sname, course_name)`

### Model B (Identifier / Code Keys — Preferred)
- `Student(student_ID, Fname, Sname, school_year)` — PK: `student_ID`
- `Course(code, name, school_year, duration)` — PK: `code`
- `Enrollment(#student_ID, #course_code, final_grade)` — PK: `(student_ID, course_code)`

| Criterion | Model A (Names) | Model B (IDs / Codes) |
| :--- | :--- | :--- |
| **Disk Space** | Repeats full strings `(Fname, Sname, course_name)` in every enrollment row | Compact fixed-size IDs/codes |
| **Query: Salim's courses** | Can query `Enrollment` directly without joining | Requires joining `Student ⋈ Enrollment ⋈ Course` (handles homonyms!) |
| **Update: Rename `'Databases'` → `'Advanced Databases'`** | Modifies a **referenced PK** — must cascade/update every FK in `Enrollment`! | Simple `UPDATE Course SET name = ...` — `Enrollment.course_code` stays untouched! |
| **M:N Representation** | Composite PK `(student_ID, course_code)` allows many courses/student & many students/course; a course with 0 students exists in `Course` with 0 rows in `Enrollment`. | Same |

---

## 2. Idempotent Creation & Population Script (`school.sql`)

```sql
-- Drop children BEFORE parents (and drop dependent views first)
DROP VIEW IF EXISTS student_courses_view;
DROP VIEW IF EXISTS student_years_view;
DROP TABLE IF EXISTS Enrollment;
DROP TABLE IF EXISTS Course;
DROP TABLE IF EXISTS Student;

-- Create parents BEFORE children
CREATE TABLE Student (
  student_ID  INT NOT NULL,
  Fname       VARCHAR(50),
  Sname       VARCHAR(50),
  school_year INT,
  CONSTRAINT pk_student PRIMARY KEY (student_ID)
);

CREATE TABLE Course (
  code        VARCHAR(50) NOT NULL,
  name        VARCHAR(100),
  school_year INT,
  duration    INT,
  CONSTRAINT pk_course PRIMARY KEY (code)
);

CREATE TABLE Enrollment (
  student_ID  INT NOT NULL,
  course_code VARCHAR(50) NOT NULL,
  final_grade INT,
  CONSTRAINT pk_enrollment PRIMARY KEY (student_ID, course_code),
  CONSTRAINT fk_enrollment_student FOREIGN KEY (student_ID) REFERENCES Student(student_ID),
  CONSTRAINT fk_enrollment_course  FOREIGN KEY (course_code) REFERENCES Course(code)
);

-- Insert parents BEFORE children
INSERT INTO Student (student_ID, Fname, Sname, school_year)
VALUES (123456789, 'Salim', 'DUPONT', 4);

INSERT INTO Course (code, name, school_year, duration)
VALUES ('INGPA-INF4000-13', 'Databases', 4, 27);

INSERT INTO Enrollment (student_ID, course_code, final_grade)
VALUES (123456789, 'INGPA-INF4000-13', 18);
```

---

## 3. Instance Modification, Constraint Diagnostics & Schema Evolution

```sql
-- Two ways to insert a student with unknown school_year (no DEFAULT)
INSERT INTO Student (student_ID, Fname, Sname, school_year)
VALUES (987654321, 'Alice', 'MARTIN', NULL);

INSERT INTO Student (student_ID, Fname, Sname)
VALUES (112233445, 'Luc', 'BERNARD');

-- Schema modification without dropping Enrollment
ALTER TABLE Enrollment ADD COLUMN course_work_grade INT;
-- Existing rows get NULL automatically (unless DEFAULT is specified)

-- Diagnostics BEFORE restoring a dropped PK or FK
SELECT student_ID, COUNT(*) FROM Student GROUP BY student_ID HAVING COUNT(*) > 1;
SELECT * FROM Student WHERE student_ID IS NULL;
SELECT e.* FROM Enrollment e
WHERE e.student_ID IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM Student s WHERE s.student_ID = e.student_ID);
```

---

## 4. Views Exercise

```sql
CREATE VIEW student_courses_view AS
SELECT s.Fname, s.Sname, c.name AS course_name,
       e.final_grade, c.school_year AS course_year, c.duration
FROM Student s
JOIN Enrollment e ON e.student_ID = s.student_ID
JOIN Course c     ON c.code = e.course_code;

-- Students enrolled in 4th-year COURSES (not 4th-year students!)
SELECT DISTINCT Fname, Sname
FROM student_courses_view
WHERE course_year = 4;

-- Simple single-table updatable view (PostgreSQL/MySQL; SQLite forbids direct view UPDATE)
CREATE VIEW student_years_view AS
SELECT Fname, Sname, school_year FROM Student;

UPDATE student_years_view SET school_year = 5
WHERE Fname = 'Salim' AND Sname = 'DUPONT';
```

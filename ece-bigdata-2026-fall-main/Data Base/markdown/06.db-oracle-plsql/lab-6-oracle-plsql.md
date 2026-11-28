---
duration: 45 min
sourcePdf: Lab 6/Lab-PLSQL.pdf
---

# Lab 6: Oracle PL/SQL — Triggers, Procedures & Functions

> Based on `Lab 6/Lab-PLSQL.pdf` (migrating the `Company` DB, Lab 3 triggers, and Lab 5 PSM routines from MySQL to Oracle PL/SQL).

## 1. Key Differences Between MySQL and Oracle Setup (`Company_Oracle`)

- **Data types:** Oracle uses `NUMBER(p, s)` and `VARCHAR2(n)` instead of MySQL's `INT`, `DECIMAL`, `VARCHAR`, and uses `TO_DATE('1981-11-17', 'YYYY-MM-DD')` or `DATE '1981-11-17'`; no `ENGINE=InnoDB` clause.
- **Why the self-referencing FK (`EMP.MGR → EMP.EID`) is added via `ALTER TABLE` and `EMP` rows inserted in stages:** Oracle enforces referential integrity strictly during each `INSERT`. Inserting managers before their subordinates (or adding the self-referencing FK via `ALTER TABLE` after creating/loading `EMP`) avoids FK violation errors when an employee references a manager row that hasn't been inserted yet.

---

## 2. Task 2 — Salary History Trigger in Oracle PL/SQL

Notice how a single compound-event Oracle trigger (`AFTER INSERT OR UPDATE OR DELETE`) with `INSERTING`, `UPDATING`, `DELETING` predicates replaces 3 separate MySQL triggers!

```sql
CREATE OR REPLACE TRIGGER salhist_trg
AFTER INSERT OR UPDATE OF SAL OR DELETE ON EMP
FOR EACH ROW
BEGIN
  IF INSERTING THEN
    INSERT INTO SALHIST (EID, UDATE, SAL)
    VALUES (:NEW.EID, :NEW.HIRED, :NEW.SAL);
  ELSIF UPDATING THEN
    IF NVL(:NEW.SAL, -1) <> NVL(:OLD.SAL, -1) THEN
      INSERT INTO SALHIST (EID, UDATE, SAL)
      VALUES (:NEW.EID, SYSTIMESTAMP, :NEW.SAL);
    END IF;
  ELSIF DELETING THEN
    INSERT INTO SALHIST (EID, UDATE, SAL)
    VALUES (:OLD.EID, SYSTIMESTAMP, NULL);
  END IF;
END;
/
```

---

## 3. Task 3 — Oracle Procedures (`department_salary_report` & `employee_status`)

```sql
CREATE OR REPLACE PROCEDURE department_salary_report AS
  CURSOR dept_cur IS SELECT DID, DNAME FROM DEPT;
  v_dept      dept_cur%ROWTYPE;
  v_total_sal NUMBER(10,2);
  v_emp_count NUMBER;
  e_no_emps   EXCEPTION;
BEGIN
  OPEN dept_cur;
  LOOP
    FETCH dept_cur INTO v_dept;
    EXIT WHEN dept_cur%NOTFOUND;
    BEGIN
      SELECT COUNT(*), SUM(SAL) INTO v_emp_count, v_total_sal
      FROM EMP WHERE DID = v_dept.DID;
      IF v_emp_count = 0 THEN
        RAISE e_no_emps;
      END IF;
      DBMS_OUTPUT.PUT_LINE(v_dept.DNAME || ': ' || v_total_sal);
    EXCEPTION
      WHEN e_no_emps THEN
        DBMS_OUTPUT.PUT_LINE(v_dept.DNAME || ': 0 (No employees)');
    END;
  END LOOP;
  CLOSE dept_cur;
END;
/

CREATE OR REPLACE PROCEDURE employee_status (p_eid IN EMP.EID%TYPE) AS
  v_job EMP.JOB%TYPE;
  v_cat VARCHAR2(30);
BEGIN
  SELECT JOB INTO v_job FROM EMP WHERE EID = p_eid;
  v_cat := CASE v_job
             WHEN 'MANAGER' THEN 'Management'
             WHEN 'CLERK'   THEN 'Support'
             ELSE 'Operations'
           END;
  DBMS_OUTPUT.PUT_LINE('Employee ' || p_eid || ': ' || v_cat);
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('Error: Employee ' || p_eid || ' does not exist');
END;
/

-- Invoke in Oracle:
BEGIN
  employee_status(7566);
  employee_status(9999);
END;
/
```

---

## 4. Task 4 — Oracle Function (`mission_status`)

```sql
CREATE OR REPLACE FUNCTION mission_status (p_eid IN EMP.EID%TYPE)
RETURN VARCHAR2 AS
  v_active NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_active
  FROM MISSION
  WHERE EID = p_eid AND ENDD IS NULL;

  IF v_active > 0 THEN
    RETURN 'Active';
  ELSE
    RETURN 'Completed';
  END IF;
END;
/

SET SERVEROUTPUT ON;
DECLARE
  v_res VARCHAR2(20);
BEGIN
  v_res := mission_status(7499);
  DBMS_OUTPUT.PUT_LINE('Output message: ' || v_res);
END;
/
```
*(Notice Oracle uses **`RETURN`** in the function header, whereas MySQL/PSM uses **`RETURNS`**!)*

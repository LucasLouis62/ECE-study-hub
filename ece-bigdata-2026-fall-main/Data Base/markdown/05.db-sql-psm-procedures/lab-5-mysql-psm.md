---
duration: 45 min
sourcePdf: Lab 5/Lab - PSM-1.pdf
---

# Lab 5: MySQL Stored Procedures, Functions, Cursors & Handlers

> Based on `Lab 5/Lab - PSM-1.pdf` and `Lab 5/Lab5_LOUISLucas_INTERGrp1.pdf` (using the `Company` database).

## 1. Stored Procedure with Validation (`add_employee`)

```sql
DELIMITER //
CREATE PROCEDURE add_employee(
  IN p_EID INT, IN p_ENAME VARCHAR(20), IN p_JOB VARCHAR(20),
  IN p_MGR INT, IN p_HIRED DATE, IN p_SAL DECIMAL(6,2),
  IN p_COMM DECIMAL(6,2), IN p_DID INT
)
BEGIN
  DECLARE v_mgr_count INT;
  SELECT COUNT(*) INTO v_mgr_count FROM EMP WHERE EID = p_MGR;
  IF p_MGR IS NOT NULL AND v_mgr_count = 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Error: Manager ID (MGR) does not exist in EMP.';
  ELSE
    INSERT INTO EMP VALUES (p_EID, p_ENAME, p_JOB, p_MGR, p_HIRED, p_SAL, p_COMM, p_DID);
  END IF;
END //
DELIMITER ;

CALL add_employee(1001, 'JOHN', 'CLERK', 7839, '2023-10-01', 1500.00, NULL, 10);
```

---

## 2. Stored Functions (`total_department_salary` & `mission_status`)

```sql
DELIMITER //
CREATE FUNCTION total_department_salary(p_DID INT)
RETURNS DECIMAL(10,2)
READS SQL DATA
BEGIN
  DECLARE v_total DECIMAL(10,2);
  SELECT COALESCE(SUM(SAL), 0) INTO v_total FROM EMP WHERE DID = p_DID;
  RETURN v_total;
END //

CREATE FUNCTION mission_status(p_EID INT)
RETURNS VARCHAR(15)
READS SQL DATA
BEGIN
  DECLARE v_active INT;
  SELECT COUNT(*) INTO v_active FROM MISSION WHERE EID = p_EID AND ENDD IS NULL;
  IF v_active > 0 THEN RETURN 'Active';
  ELSE RETURN 'Completed';
  END IF;
END //
DELIMITER ;

SELECT total_department_salary(40);        -- Returns 0.00 (empty dept!)
SELECT ENAME, mission_status(EID) FROM EMP;
```

---

## 3. Procedure with `IF` + `CASE` (`employee_status`)

```sql
DELIMITER //
CREATE PROCEDURE employee_status(IN p_EID INT)
BEGIN
  DECLARE v_count INT;
  DECLARE v_job VARCHAR(20);
  DECLARE v_msg VARCHAR(50);

  SELECT COUNT(*), MAX(JOB) INTO v_count, v_job FROM EMP WHERE EID = p_EID;
  IF v_count = 0 THEN
    SET v_msg = 'Error: Employee does not exist';
  ELSE
    CASE v_job
      WHEN 'MANAGER' THEN SET v_msg = 'Management';
      WHEN 'CLERK'   THEN SET v_msg = 'Support';
      ELSE                SET v_msg = 'Operations';
    END CASE;
  END IF;
  SELECT v_msg AS Employee_Status;
END //
DELIMITER ;
```

---

## 4. Cursor Loop + Custom Error Handler (`department_salary_report`)

Remember MySQL's mandatory declaration order inside `BEGIN ... END`: **1) Variables → 2) Cursors → 3) Handlers**.

```sql
DELIMITER //
CREATE PROCEDURE department_salary_report()
BEGIN
  DECLARE v_did INT;
  DECLARE v_dname VARCHAR(20);
  DECLARE v_total_sal DECIMAL(10,2);
  DECLARE v_emp_count INT;
  DECLARE v_finished INT DEFAULT 0;
  DECLARE v_status VARCHAR(50);

  DECLARE dept_cursor CURSOR FOR SELECT DID, DNAME FROM DEPT;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_finished = 1;
  DECLARE CONTINUE HANDLER FOR SQLSTATE '45000'
  BEGIN
    SET v_total_sal = 0;
    SET v_status = 'Error Handled: No employees';
  END;

  DROP TEMPORARY TABLE IF EXISTS Temp_Salary_Report;
  CREATE TEMPORARY TABLE Temp_Salary_Report (
    Department_Name VARCHAR(20), Total_Salary DECIMAL(10,2), Notes VARCHAR(50)
  );

  OPEN dept_cursor;
  report_loop: LOOP
    FETCH dept_cursor INTO v_did, v_dname;
    IF v_finished = 1 THEN LEAVE report_loop; END IF;

    SELECT COUNT(*), SUM(SAL) INTO v_emp_count, v_total_sal
    FROM EMP WHERE DID = v_did;

    IF v_emp_count = 0 THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Department has no employees';
    ELSE
      SET v_status = 'OK';
    END IF;
    INSERT INTO Temp_Salary_Report VALUES (v_dname, v_total_sal, v_status);
  END LOOP report_loop;
  CLOSE dept_cursor;

  SELECT * FROM Temp_Salary_Report;
  DROP TEMPORARY TABLE Temp_Salary_Report;
END //
DELIMITER ;
```

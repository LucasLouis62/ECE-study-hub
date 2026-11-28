---
sourcePdf: TP3.pdf
duration: 2 hours
---

# Lab 3: Designing Data Warehouses with Star and Snowflake Schemas

## Objectives

- Identify **facts**, **measures**, and **dimensions** from business requirements
- Design **Star** and **Snowflake** schemas (modeling dimension hierarchies)
- Write analytical SQL queries (aggregations, averages, totals, Top-N rankings)

## Exercise 1 — Disposable Tableware Sales

A disposable tableware manufacturer tracks sales across distribution points (`Brand`, `Type`, `Address`, `Department`, `Region`), products (`Type`, `Category`), and time (`Month`, `Quarter`, `Year`). Measures: **number of items sold**, **revenue per item**.

- **Q1.1:** Identify the observed fact.
- **Q1.2:** Identify the dimensions and measures.
- **Q1.3:** Build the **Star Schema**.

## Exercise 2 — Fast-Food Company Sales

Tracks food sales by Food Item (`name`, `type`, `category`), Restaurant (`name`, `city`, `country`), and Date (`Day`, `Week`, `Month`, `Year`). Measures: **quantity sold**, **profit generated**.

- **Q2.1:** Build the Star Schema.
- **Q2.2:** Transform into a **Snowflake Schema** modeling hierarchies (`Day → Week → Month → Year`, `City → Country`, `Type → Category`).
- **Q2.3:** Extend the model to also track **number of orders per restaurant per day**.

## Exercise 3 — University Teaching & Student Results

Operational tables: `Student`, `Course`, `Teacher`, `ExamType`, `Registration`, `Compose (grade, date)`, `Teach (nbHours)`, `Responsible (dischargeHours)`.

Indicators to compute:
1. Average student grade per course on a given date
2. Teaching hours per teacher and per course
3. Discharge hours per teacher and per course

- **Q3.1:** Propose Star and Snowflake schemas *(note: multiple facts → Constellation!)*.
- **Q3.2:** Write the SQL queries calculating all three indicators.

## Exercise 4 — Exam Success Factors

Anonymous exam data: Student (`age`, `gender`), Course (`name`, `compulsory/optional`), Exam (`date`, `semester`, `season`, `grade`, `pass/fail`). Must answer exam success counts by course, compulsory courses, gender, age (22-year-olds passing Relational Databases), and Winter 2002.

- **Q4.1:** Build the Star Schema.
- **Q4.2:** Build the Snowflake Schema modeling hierarchies (`course type`, `gender`, `semester`, `season → year`).

## Exercise 5 — BreeFox Interactive TV

Fact table **Action** links `Date`, `Household`, and `Broadcast`, storing `(ActionType, ActionDuration, RemainingDuration, ParentalControlFlag)`.

- **Q5.1:** Identify and justify the fact table and dimensions.
- **Q5.2:** SQL for cumulative viewing time per `ProgramType` and `TimeSlot`.
- **Q5.3:** SQL for the **Top 10** most watched program types by cumulative viewing time.
- **Q5.4:** SQL for a monthly report of `ActionType = 'InformationRequest'` count and associated viewing duration.

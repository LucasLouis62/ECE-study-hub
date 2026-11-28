---
sourcePdf: Lab2.pdf
duration: 1.5 hours
---

# Lab 2: Practical Analysis of DW Layers and Strategies

## Objectives

- Structure a Data Warehouse across its layers (**Sources, Staging, ODS, DW, Data Marts, BI Tools**)
- Analyze 8 real-world industry scenarios and distinguish **batch vs. streaming** flows
- Critically evaluate **Top-Down (Inmon)**, **Bottom-Up (Kimball)**, and **Hybrid** deployment strategies

## Layer Definitions Reminder

- **Data Sources:** Operational & external origins of raw data.
- **Staging Area:** Temporary/persistent zone where ETL/ELT cleans, deduplicates, validates, and standardizes raw data (not accessed by business users).
- **ODS (Operational Data Store):** Integrated near real-time store of *current* operational activity (unlike DW, does not focus on long-term history).
- **Data Warehouse (DW):** Integrated historical enterprise repository.
- **Data Marts:** Department-specific analytical subsets.
- **BI Tools:** Dashboards, reporting, and visualization platforms.

## 8 Industry Scenarios

| # | Industry | Sources | Batch vs. Streaming | ODS Focus | DW Platform | Data Marts | BI Tool |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **E-commerce** | ERP, CRM, web logs, payment gateway | Nightly batch (ERP/CRM) + Streaming (web logs) | Carts & payments | PostgreSQL | Sales, Marketing | Power BI |
| 2 | **Healthcare** | EHR, labs, insurance claims, patient IoT | Nightly batch + Continuous IoT streaming | Ongoing admissions & treatments | Oracle (10+ yrs) | Clinical, Finance | Tableau |
| 3 | **Retail Chain** | POS, suppliers, loyalty cards, social media | Nightly (POS/suppliers), weekly (loyalty) | Daily sales & promotions | Snowflake | Inventory, Customer | QlikView |
| 4 | **Banking** | Core banking, CRM, credit cards, fraud systems | Overnight batch + Streaming (fraud) | Real-time fraud detection | Teradata | Risk, Customer | Tableau |
| 5 | **Media & Streaming** | Subscribers, content library, app logs, ads | Daily (subscribers) + Near real-time (app logs) | Recent viewing sessions | BigQuery | Content, Marketing | Looker |
| 6 | **Logistics** | Truck GPS/IoT, warehouse, OMS, partner APIs | Nightly batch + GPS/IoT streaming | Real-time fleet tracking | Snowflake | Fleet, Customer | Power BI |
| 7 | **University** | Student info, LMS, HR, financial aid | Nightly batch + Exam-period LMS streaming | Current semester enrollments | Central DW | Student, Finance | Tableau |
| 8 | **Manufacturing** | ERP, MES, machine IoT sensors, suppliers | Nightly (ERP/MES) + Continuous IoT | Machine health monitoring | Central DW | Production, Supply Chain | QlikView |

## Tasks (For Each Scenario)

1. Identify the **Sources, Staging, ODS, DW, Data Marts, and BI Tools**.
2. Draw the architecture diagram highlighting **batch vs. streaming** data flows.
3. Recommend and justify the most suitable deployment strategy (**Top-Down**, **Bottom-Up**, or **Hybrid**).

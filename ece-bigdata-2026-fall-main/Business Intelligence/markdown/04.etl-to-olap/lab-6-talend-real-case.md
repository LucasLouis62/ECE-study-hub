---
sourcePdf: LAB 6 REAL CASE TALEND.pdf
duration: 2 hours
---

# Lab 6: Real-World Case Study with Talend (Stock Monitoring)

## Context

As logistics manager, build an automated **stock monitoring and alerting system** in Talend using two source files: `stocks.csv` and `daily_sales.csv`.

## Exercise 1 — Critical Stock Analysis

1. Read `stocks.csv`.
2. Compute ratio: `Current_Stock / Minimum_Stock`.
3. Filter high-risk products where `ratio < 0.5`.
4. Export results to `critical_stocks.csv`.

## Exercise 2 — Simulation of Future Stocks

1. Join `stocks.csv` and `daily_sales.csv` on `ID_Product` (via `tMap`).
2. Compute projected stock: `Current_Stock - Quantity_Sold`.
3. Identify potential stock shortages.

## Exercise 3 — Automatic Alerts by Category

1. Define alert thresholds by category.
2. Generate two alert files:
   - `alert_rupture.csv` (`stock < minimum`)
   - `alert_risk.csv` (`stock < minimum * 1.2`)

## Exercise 4 — Sales Dashboard Dataset

1. Aggregate sales by product and category (`tAggregateRow`).
2. Compute revenue per product.
3. Export to `sales_dashboard.csv`.

## Exercise 5 — Complete Automated Workflow

Orchestrate an end-to-end Talend workflow that:
1. Reads stocks
2. Generates alert files
3. Sends an automatic email (`tSendMail`) if a critical breakdown occurs
4. Logs execution actions to a log file

## Deliverables
- Functional Talend jobs, Critical Stock Analysis Report, Sales Dashboard dataset, and Automated Alert System.

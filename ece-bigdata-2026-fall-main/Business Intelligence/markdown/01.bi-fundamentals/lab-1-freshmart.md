---
sourcePdf: TP01.pdf
duration: 1.5 hours
---

# Lab 1.1: Foundations of Business Intelligence (FreshMart Case)

## Learning Objectives

- Identify the limitations of traditional operational information systems
- Explain the role of BI in improving decision-making and ROI
- Describe a BI architecture (ETL, Data Warehouse, Data Marts, OLAP)
- Differentiate between OLTP and OLAP through concrete examples
- Calculate ROI for a BI project and discuss strategic outcomes

## Company Background — FreshMart

FreshMart is a medium-sized retail chain with **50 supermarkets** generating thousands of daily transactions across:

- **POS (Point of Sale)** systems for sales transactions
- **CRM** for customer loyalty cards
- **ERP** for inventory and suppliers
- **Spreadsheets** maintained by store managers
- **External sources** (market reports, social media feedback)

**Current Challenges:**
- Overstock on some products and shortages on others
- Slow weekly reporting processes
- Poorly targeted marketing campaigns
- Decisions driven by intuition rather than evidence

## Step 1 — Understanding the Problem

- What are the main issues FreshMart faces with its current information systems?
- Why can't OLTP systems alone solve these problems?

## Step 2 — Introducing BI

- Define Business Intelligence in your own words.
- What strategic benefits can BI bring to FreshMart?

## Step 3 — FreshMart BI Architecture

1. **Data Collection:** Extract from POS, CRM, ERP, Excel, and external sources.
2. **ETL Process:** Extract sales/customer/inventory → Transform (clean missing values, standardize formats, merge customer IDs) → Load into central DW.
3. **Storage:** Enterprise Data Warehouse + Departmental Data Marts (**Sales**, **Marketing**, **Finance**).
4. **Analysis & Presentation:** Dashboards for managers, OLAP cubes for analysts, data mining for marketing predictions.

**Exercises:**
- Draw FreshMart's BI architecture diagram.
- Identify which data belongs to the **Sales Data Mart** vs. the **Marketing Data Mart**.

## Step 4 — OLTP vs. OLAP at FreshMart

- **OLTP Example:** Customer buys milk → stock level is updated instantly in the POS database.
- **OLAP Example:** Marketing team analyzes dairy product sales trends across all 50 stores over the last 12 months.
- Explain why FreshMart needs **both** OLTP and OLAP.

## Step 5 — ROI Analysis

FreshMart invests **€400,000** in BI (infrastructure, licenses, training). After 1 year:

- **€150,000** saved in stock optimization
- **€300,000** additional sales from targeted marketing
- **€50,000** saved in staff efficiency

> **Calculation check:** Total gains = €500,000; Net benefit = €500,000 − €400,000 = €100,000; **ROI = (€100,000 / €400,000) × 100 = 25%** in Year 1 alone!

- Calculate the ROI and discuss whether this justifies the BI investment.

## Step 6 — Strategic Outcomes

- Better demand forecasting (fewer stockouts and less overstock)
- Targeted promotions and higher customer engagement
- Daily dashboards replacing weekly reports
- Stronger competitiveness in retail

**Discussion:** What long-term advantages can FreshMart gain from continuing to invest in BI?

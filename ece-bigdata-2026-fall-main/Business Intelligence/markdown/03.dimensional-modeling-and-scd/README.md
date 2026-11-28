---
sourcePdf: chapitre3.pdf
duration: 2 hours
---

# Advanced Dimensional Modeling

## Course Objectives

- Differentiate between **Star**, **Snowflake**, and **Fact Constellation (Galaxy)** schemas and know when to use each
- Define facts, dimensions, surrogate keys, and granularity levels
- Manage dimensional changes over time using **Slowly Changing Dimensions (SCD Types 0, 1, 2, 3, 4)**

## Components of Data Warehouse Schemas

### Fact Table
Central table storing quantitative business **measures** (sales amount, quantity sold, hours worked) that can be aggregated (`SUM`, `AVG`, `COUNT`).

- **Primary Key:** Uniquely identifies each fact record.
- **Foreign Keys:** Reference primary keys of associated dimension tables.
- **Granularity:** Defines the exact level of detail (e.g., per transaction, per day, or per month).

### Dimension Table
Stores descriptive attributes giving context to measures and enabling filtering/grouping.

- **Primary Key:** Typically a **surrogate key** (artificial integer key independent of source natural keys).
- Smaller than fact tables (hundreds to thousands of rows).
- Supports **hierarchies** (e.g., `City → Country`, `Day → Month → Year`) for **roll-up** and **drill-down**.

## Three Data Warehouse Schema Architectures

### 1. Star Schema
One central fact table directly connected to denormalized dimension tables.

- **Advantages:** Simple to design and understand, fastest query performance (fewer joins), ideal for OLAP.
- **Disadvantages:** Data redundancy in denormalized dimensions; lack of normalization can risk update inconsistencies.

### 2. Snowflake Schema
Dimension tables are **normalized** (split into sub-dimension tables representing hierarchies) to reduce redundancy.

- **Advantages:** Minimizes data redundancy, saves storage space, cleanly models complex hierarchies.
- **Disadvantages:** More complex design and SQL queries; slightly slower performance due to additional joins.

### 3. Fact Constellation Schema (Galaxy Schema)
Contains **multiple fact tables sharing common (conformed) dimension tables**, modeling complex enterprises with multiple business processes (e.g., Sales + Shipping sharing Time, Product, Store).

- **Advantages:** Models multi-process enterprises cleanly, reuses shared dimensions, flexible to extend with new facts/dimensions.
- **Disadvantages:** Higher storage & potential redundancy if dimensions are denormalized; complex to scale across very deep hierarchies.

| Schema | Fact Tables | Dimensions | Query Speed | Storage / Redundancy |
| --- | --- | --- | --- | --- |
| **Star** | Single | Denormalized | Fastest (fewest joins) | Higher redundancy |
| **Snowflake** | Single | Normalized (split hierarchies) | Slower (more joins) | Lowest storage / minimal redundancy |
| **Constellation (Galaxy)** | Multiple | Shared (conformed) | Fast across shared axes | Higher complexity & storage |

## Slowly Changing Dimensions (SCD)

**Slowly Changing Dimensions (SCDs)** define how a data warehouse tracks changes to descriptive attributes over time while entities keep the same **natural key** (e.g., `product_id`, `customer_id`). Without historization, KPI trends become inaccurate.

### Types of Slowly Changing Dimensions

| SCD Type | Strategy | History Kept | Mechanism / Example | When to Use |
| --- | --- | --- | --- | --- |
| **Type 0** | Fixed Attributes | Original only (immutable) | Never updated (e.g., date of birth, launch date) | Static reference attributes |
| **Type 1** | Overwrite Old Values | None | Overwrites old value in place (e.g., typo fix, current email) | Only current state matters |
| **Type 2** | Full History (New Row) | Full history | Inserts a new row with new **surrogate key**, `valid_from`, `valid_to`, `is_current` (e.g., employee role, price tier) | Full historical KPI impact analysis |
| **Type 3** | Limited History (Extra Columns) | Current + 1 previous | Adds column(s) in the same row (`current_location`, `previous_location`) | Only need current vs. prior value |
| **Type 4** | Separate History Table | Full audit trail | Main table holds current records only; separate history table logs past versions | Fast current queries + full audit trail |

## Implementing SCDs in 5 Steps

1. **Audit existing data:** Identify natural keys and mutable attributes.
2. **Prioritize problem areas:** Focus on high-impact dimensions (`customer_segment`, `product_pricing`) where overwriting distorts KPIs.
3. **Choose the right SCD type:** Based on change frequency, history need, and analytical/compliance requirements.
4. **Handle legacy data:** Start fresh going forward OR backfill history from snapshots/logs.
5. **Build ETL/ELT logic:** Detect changes efficiently (e.g., **hashing** tracked columns) and maintain metadata (`surrogate_key`, `valid_from`, `valid_to`, `is_current`).

### Techniques for Managing SCDs

| Technique | Processing Style | Best Use Cases | Advantages | Limitations |
| --- | --- | --- | --- | --- |
| **ETL Batch** | Scheduled batch loads | Large volumes, historical audits | Well-established, rich history | Not real-time, heavy workload |
| **CDC (Change Data Capture)** | Real-time | High-frequency updates, SCD Type 2 | Fast, accurate, keeps DW in sync | Complex setup, depends on source support |
| **Effective Dating** | Row-based (`valid_from`, `valid_to`) | SCD Type 2, trend analysis | Clear timeline, easy point-in-time queries | Risk of date gaps/overlaps if timestamps drift |

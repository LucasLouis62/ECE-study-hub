---
sourcePdf: chapitre2.pdf
duration: 2 hours
---

# Fundamentals of Data Warehouse (DW)

## Course Objectives

- Explain the layered architecture of a Data Warehouse
- Describe the role of the staging area, ODS, and data marts
- Understand the importance of metadata and data governance in DW
- Compare deployment strategies: **Top-Down (Inmon)**, **Bottom-Up (Kimball)**, and **Hybrid**
- Evaluate advantages and limitations of each approach in real business contexts

## What Is a Data Warehouse?

A **Data Warehouse (DW)** is a centralized repository collecting and storing data from multiple heterogeneous sources (databases, ERP, CRM, files, APIs, IoT) to provide a single, integrated view for OLAP analysis and reporting.

> `Multiple Data Sources → Data Warehouse → Analysis & Reporting → Better Decisions`

### Four Core Characteristics of a Data Warehouse (Inmon)

1. **Subject-Oriented:** Organized around major business subjects (customers, products, sales, revenue) rather than daily operational processes; excludes irrelevant details.
2. **Integrated:** Consolidates heterogeneous sources under consistent naming conventions, formats, and units — establishing a **Single Version of the Truth**.
3. **Non-Volatile:** Data is stable: once loaded, it is not updated or deleted in place. Only loading and querying are performed, guaranteeing traceability.
4. **Historical (Time-Variant):** Records snapshots linked to time dimensions (days, months, years) to analyze long-term trends and changes over time.

## Layered Architecture of a Data Warehouse

Most Data Warehouses follow **4 logical layers** (fed via ETL or ELT):

### 1. Data Source Layer
Origin of internal and external raw data:
- Operational databases (MySQL, PostgreSQL, Oracle)
- Cloud / enterprise apps (Salesforce, Google Analytics, SAP)
- Flat files (CSV, JSON, XML)
- APIs & streaming feeds (Kafka, IoT sensors)

### 2. Staging (Transformation) Layer
Intermediate storage and processing area between sources and the warehouse. Two design modes:

| Temporary Staging (Non-Persistent) | Persistent Staging |
| --- | --- |
| Data is loaded, transformed, moved to DW, then truncated/dropped | Historical staging data is retained for auditing, debugging, or reprocessing |
| Common in standard batch ETL/ELT | Useful for SCDs, reconciliation, and raw landing zones |

**8 Key Steps in the Staging Area:**
1. Data Extraction
2. Data Profiling (completeness, anomalies)
3. Data Cleansing (duplicates, errors)
4. Data Transformation (reformatting to target schema)
5. Data Validation (business rules)
6. Data Integration (merging & conflict resolution)
7. Intermediate Storage
8. Data Loading (into DW or Data Mart)

### 3. Data Storage Layer (ODS, DW & Data Marts)

- **ODS (Operational Data Store):** Stores the most recent integrated operational data for near real-time operational reporting (current state, not long-term history).
- **Data Warehouse (DW):** The "big picture" — enterprise-wide integration, scalable, single source of truth.
- **Data Mart (DM):** A "zoomed-in view" tailored to a single department (Sales, Marketing, Finance).

| Aspect | Data Warehouse (DW) | Data Mart (DM) |
| --- | --- | --- |
| Scope | Enterprise-wide | Department-specific |
| Size | Terabytes to petabytes | Smaller, focused datasets |
| Data Source | Multiple heterogeneous systems | Subset of DW (or directly from sources) |
| Management | Complex | Easier to manage |
| Performance | Requires tuning for massive queries | Faster for focused reporting |
| Cost | Higher | Lower, cost-effective |

### 4. Data Presentation Layer
Where business users interact with data via **BI tools** (dashboards/reports), **data mining tools**, and **direct SQL / ad hoc queries**. For business stakeholders, the presentation layer *is* the data warehouse.

## Metadata & Data Governance

- **Metadata ("data about data"):**
  - **Technical metadata:** schemas, tables, ETL mappings, transformations, lineage.
  - **Business metadata:** KPIs, business glossary terms, calculation rules.
- **Data Governance:** Managing data as a strategic asset — guarantees quality (accuracy, consistency, completeness), enforces security & compliance (access control, auditing, GDPR), and defines roles (**data owners, stewards, custodians**).

## Deployment Strategies: Top-Down vs. Bottom-Up vs. Hybrid

### Top-Down Architecture (Bill Inmon)
Build a centralized, normalized **Enterprise Data Warehouse (EDW)** first as the single source of truth, then derive **dependent departmental Data Marts** from it.

- **Advantages:** Unified single source of truth, very low redundancy, simpler update consistency, flexible when business requirements evolve, handles enterprise-wide reporting.
- **Disadvantages:** High upfront cost & long time to value, growing model complexity, requires scarce expert modelers, extra ETL layer to populate marts.

### Bottom-Up Architecture (Ralph Kimball)
Build **departmental Data Marts** first using denormalized dimensional modeling (**star schemas**) directly from operational sources, then progressively integrate them via **conformed dimensions** into an EDW.

- **Advantages:** Fast construction & quick wins, user-friendly star schemas, smaller footprint, fast analytical retrieval, smaller team & lower initial budget, conformed dimensions ensure consistency across marts.
- **Disadvantages:** Risk of losing "single source of truth" (silos), update anomalies from denormalization, adding columns to wide fact tables can hurt performance, harder to integrate legacy enterprise data.

### Hybrid Architecture
Develops a centralized EDW for enterprise governance in parallel with departmental Data Marts for rapid quick wins, progressively harmonizing standards and eliminating redundancy.

### Comparison Matrix

| Factor | Top-Down (Inmon) | Bottom-Up (Kimball) | Hybrid |
| --- | --- | --- | --- |
| Initial Focus | Enterprise DW first, then marts | Departmental marts first, then DW | Parallel EDW + marts |
| Speed to Value | Slower | Fast (quick wins) | Moderate (quick wins + long-term) |
| Governance | Strong centralized control | Decentralized per department | Balanced |
| Cost / Resources | High upfront investment | Lower initial cost, iterative | Phased investment |
| Best For | Enterprise-wide unified governance | Agile teams needing fast ROI | Organizations needing both speed & governance |
| Main Risk | Long time to ROI, resource-heavy | Silos & integration rework | Higher design complexity |

### How to Choose?
- **Choose Inmon (Top-Down)** when you need enterprise-wide governance, frequently changing reporting requirements (normalized models adapt well), skilled teams, and long-term executive investment.
- **Choose Kimball (Bottom-Up)** when you need quick wins, department-specific BI, stable reporting requirements, and have a smaller team/budget.

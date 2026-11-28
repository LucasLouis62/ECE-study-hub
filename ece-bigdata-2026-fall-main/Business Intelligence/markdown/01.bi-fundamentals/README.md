---
sourcePdf: chapitre1.pdf
duration: 2 hours
---

# Fundamentals of Business Intelligence

## Course Objectives

- Analyze the challenges of Business Intelligence (BI) within the company
- Compare OLTP vs. OLAP approaches
- Assess the BI tools ecosystem

## Introduction: Data Explosion

Today, companies generate and collect massive volumes of data from:

- Transactions and sales
- Social media and customer interactions
- Websites and applications
- Connected devices and IoT sensors
- ERP, CRM, and business systems
- External data and open data

**The Challenge:** Data is often scattered, heterogeneous, and difficult to exploit in its raw form. Without the right tools, decision-makers struggle to extract clear and reliable insights.

**The Opportunity:** Properly leveraged data enables organizations to anticipate needs, improve operational efficiency, better target customers, and foster innovation.

**Business Intelligence (BI)** provides methods and solutions to:

- Transform raw data into meaningful information
- Facilitate and accelerate decision-making
- Optimize overall performance and increase competitiveness (maximizing ROI)

## Definition and Challenges of BI

### BI vs. BA (Business Analytics)

While closely related and aimed at simplifying decision-making, **Business Analytics (BA)** builds upon **Business Intelligence (BI)**:

- **BI** delivers operational data and facts (**who, what, when, how much**) through dashboards, reports, and ad hoc queries.
- **BA** provides deeper insights (**why** and predictive/prescriptive modeling) that explain and anticipate trends.

### Definition of Business Intelligence

**Business Intelligence (BI)** (*informatique décisionnelle* in French) is a set of processes, technologies, skills, and applications used to collect, manage, and analyze organizational data stored in data warehouses or data marts, transforming it into actionable insights for executives and managers (**data-driven strategy**).

### Why Build a BI System?

Production (operational) information systems cannot answer strategic questions (e.g., *sales by product range, vendor grade, region, and store for week 2 of last September*) because:

- Data sources are too complex and heterogeneous
- Analytical queries are computationally costly
- Operational systems cannot be interrupted or slowed down
- There is no historical data traceability
- Company data is scattered across silos

This creates **3 Core Requirements**:

1. **Data History (Historization)** — keep historical snapshots over time
2. **Centralization** — unify scattered data (Purchases, Sales, CRM, ERP...)
3. **Analysis** — enable multidimensional reporting and exploration

### Goals & Application Domains of BI

- Facilitate decision-making and deliver **the right information to the right people at the right time**
- Understand the market environment and generate tailored reports per department
- Support data-driven strategies through **DataPrep** (preparation) and **DataViz** (visualization)
- **Domains:** Market data (competitors, social media), Marketing (web traffic, consumer behavior), Finance (billing, cash flow), Human Resources (absences, turnover).

### History of Business Intelligence

- **1865:** First use of the term by *Richard Millar Devens* (a banker gaining strategic advantage from market information).
- **1958:** *Hans Peter Luhn* (IBM) explored automating information collection and analysis.
- **1960s–1970s:** Emergence of Data Management Systems & Decision Support Systems (DSS) → basis for OLAP, EIS, and Data Warehouses.
- **1990s:** BI gained adoption but remained complex; business users depended heavily on IT for reports.
- **2000s:** Rise of **Self-Service BI** & visualization tools (Tableau, QlikView) + ERP/CRM integration.
- **2010s:** Big Data & **Cloud BI** era; AI/ML for predictive/prescriptive analytics (Power BI, Tableau, Qlik, Looker).
- **2020s–2025:** **Augmented analytics** (AI-assisted exploration), **real-time BI** (streaming/IoT), data democratization, and unified platforms combining BI, Big Data, AI, and governance.

### Advantages and Disadvantages of BI

| Advantages | Disadvantages |
| --- | --- |
| Clear, interactive dashboards & simplified reporting | High costs (implementation, licenses, infrastructure, maintenance) |
| Data-driven decisions based on accurate insights | Technical complexity requiring specialized skills |
| Consolidated internal & external data sources | Data dependency (dirty/incomplete data causes biased analyses) |
| Improved efficiency by detecting bottlenecks | Long implementation time (months to years before value) |
| Deeper customer, market & performance insights | Resistance to change among employees/managers |
| Faster, more informed decision-making | Information overload (too many reports/metrics) |
| Higher customer & employee satisfaction | Security risks from centralizing sensitive data |

## Most Popular BI Tools Ecosystem

- **Microsoft Power BI:** Strong modeling & reporting, seamless Office 365 integration, AI insights, cloud collaboration.
- **Tableau:** Leading drag-and-drop data visualization, strong community, connects to cloud & on-prem sources, AI-assisted analytics.
- **Qlik Sense:** Self-service discovery powered by an **associative data model** for flexible exploration beyond rigid hierarchies.
- **Looker (Google Cloud):** Web-based real-time exploration using **LookML** customizable data modeling; tightly integrated with Google Cloud.
- **SAP BusinessObjects:** Comprehensive enterprise suite tailored for large organizations running SAP ecosystems.
- **Domo:** Cloud-based, real-time data integration with social collaboration and **mobile-first** design.

## How BI Drives ROI (Return on Investment)

**ROI** evaluates investment efficiency by comparing the gain generated relative to its cost:

$$\text{ROI} = \frac{\text{Net Gain} - \text{Cost}}{\text{Cost}} \times 100$$

BI improves ROI by:

- **Reducing costs** — identifying waste and optimizing inventory
- **Increasing revenue** — personalizing offers and targeting customers
- **Accelerating decisions** — real-time dashboards instead of delayed manual reports
- **Lowering risks** — replacing intuition with verified data

## Business Intelligence Architecture (4 Components)

1. **Data Collection:** Gathers heterogeneous data from operational systems (ERP, databases, flat files), archives (history), internal spreadsheets, and external market/competitor feeds.
2. **ETL Process (Extract, Transform, Load):**
   - **Extraction:** Identify, read, and pull relevant data from sources.
   - **Transformation:** Cleaning (missing values, errors, duplicates), formatting/standardization, merging/splitting fields, and **assigning surrogate keys**.
   - **Loading:** **Initial loading** (first load / recovery) and **Incremental loading** (periodic additions).
3. **Data Storage:** Centralized **Data Warehouse** and/or departmental **Data Marts**.
4. **Data Analysis & Presentation:** Reporting, Dashboards, OLAP cubes, and Data Mining.

### Data Mart vs. Data Warehouse

| Aspect | Data Mart | Data Warehouse |
| --- | --- | --- |
| Focus | Single subject or functional area | Enterprise-wide repository |
| Data Sources | Few sources linked to one line of business | Many internal & external sources across the enterprise |
| Size | < 100 GB | 100 GB minimum, often terabytes |
| Normalization | Normalized or denormalized | Mostly denormalized for query performance |
| Decision Types | Tactical (specific business lines) | Strategic (enterprise-wide) |
| Cost | Typically from $10,000+ | Often > $100,000 (lower on cloud pay-per-use) |
| Setup Time | 3–6 months | At least 1 year on-premise (faster on cloud) |
| Data Held | Typically summarized data | Raw data, metadata, and summary data |

## OLTP vs. OLAP: Comparative Analysis

- **OLTP (Online Transaction Processing):** Manages high volumes of short, real-time daily transactions (`INSERT`, `UPDATE`, `DELETE`) with low latency (ms) and normalized relational tables (e.g., POS checkout, online banking, airline reservations, e-commerce orders).
- **OLAP (Online Analytical Processing):** Optimized for complex read-intensive multidimensional queries (cubes, dimensions, measures) over massive historical datasets updated periodically in batches (e.g., retail sales trends, customer segmentation, fraud/campaign analytics).

| Aspect | OLAP | OLTP |
| --- | --- | --- |
| Main Goal | Analyze aggregated data, trends & decision support | Process day-to-day transactions reliably |
| Users | Managers, analysts, decision-makers | Operational staff, clerks, end-users |
| Data Model | Multidimensional (cubes, dimensions, measures) | Relational (normalized tables) |
| Focus | Read-intensive (complex historical queries) | Write-intensive (frequent updates) |
| Performance | Seconds/minutes to hours; periodic batch updates | Milliseconds; real-time short transactions |
| Storage Size | Terabytes to petabytes | Gigabytes |
| Decision Type | Strategic / Tactical | Operational / Day-to-day |

## Conclusion

Modern Business Intelligence unifies three complementary layers: **Operational Information Systems (OLTP)** for daily transactions, **Decision Support Systems (OLAP / Data Warehouse)** for consolidation and historical analysis, and **BI Tools** for dashboards, reporting, and data mining.

---
sourcePdf: chapitre5.pdf
duration: 2 hours
---

# Advanced Report Creation and Visualization

## Course Objectives

- Transform analyzed data into clear, actionable visualizations
- Apply **dashboard design principles** (clarity, ease of use, flexibility, storytelling)
- Choose the right chart types and interactive visualization techniques
- Define and monitor **Key Performance Indicators (KPIs)** across strategic, tactical, and operational levels

## Part 1: Dashboard Design Principles

### What Is a Dashboard?
A **dashboard** is a visual decision-support tool consolidating data from multiple sources into a single interface (charts, diagrams, tables, gauges) to monitor **KPIs**, identify trends, and accelerate data-driven decisions "at a glance."

*(Dresner Advisory Services found organizations leveraging BI dashboards were **2x more likely** to improve decision-making and saw a **24% revenue increase**.)*

### Four Types of Dashboards

| Dashboard Type | Time Horizon | Primary Audience | Main Purpose & Example |
| --- | --- | --- | --- |
| **1. Analytical** | Historical / multi-year | Data analysts | Deep exploration to understand *"why"* behind trends & patterns (line charts, scatter plots; seasonal sales analysis) |
| **2. Operational** | Real-time / daily | Operations managers | Live monitoring & rapid reaction (support ticket queue, agent availability, daily production) |
| **3. Strategic** | Long-term ("macro") | Executives / leadership | High-level, simple overview of core company KPIs (quarterly revenue, profit margin, market share) |
| **4. Tactical** | Short-to-medium term | Middle managers | Bridges strategy and field execution for a specific area (marketing campaign spend, conversion rate, CAC) |

### 4 Common Dashboard Design Pitfalls

1. **Information overload:** Cramming too many charts and metrics onto one screen causes cognitive confusion.
2. **Lack of visual hierarchy:** Failing to spotlight the most critical KPIs first forces users to hunt for key signals.
3. **Inconsistent or misleading visuals:** Inconsistent colors/fonts (e.g., using the same color for good and bad news) or truncated axes distort interpretation.
4. **Ignoring context & user needs:** A "one-size-fits-all" dashboard fails because a Sales Director and a Product Manager need different views.

### 3 Key Features of High-Performance Dashboards

- **Clarity:** Strong visual hierarchy, right chart for the job (bars for comparison, lines for trends), zero clutter.
- **Flexibility:** Dynamic interactivity & personalization (filters, slicers, drill-down exploration).
- **Responsiveness:** Adapts cleanly across desktops, tablets, and mobile screens.

## Part 2: Visualization Techniques & Chart Selector

| Chart Type | Strengths | Weaknesses | Typical Use Case |
| --- | --- | --- | --- |
| **Histogram** | Shows frequency distribution clearly | Sensitive to bin size | Age distribution / healthcare planning |
| **Heatmap** | Reveals density & correlations | Overwhelming with too much data | E-commerce UX/UI click activity |
| **Line Graph** | Ideal for continuous trends over time | Cluttered if too many lines | Financial / stock monitoring |
| **Bar Chart** | Easy, accurate category comparisons | Less effective with huge categories | Annual sales by region |
| **Pie Chart** | Shows part-to-whole proportions | Hard to compare small/similar slices | Market share (few categories only) |
| **Treemap** | Compact display of hierarchical proportions | Complex with too many nested levels | Budget / portfolio breakdown |
| **Area Graph** | Shows cumulative trends over time | Misleading if Y-axis doesn't start at 0 | Cumulative revenue / CO₂ emissions |
| **Funnel Chart** | Highlights drop-off bottlenecks | Works ONLY for sequential stages | Sales / conversion pipeline |
| **Word Cloud** | Highlights frequent terms quickly | Low analytical precision | Customer review text overview |
| **Gauge Chart** | Instant single-KPI status reading | Shows only ONE value | Industrial machine KPIs |

### Visualization Components, Benefits & Limitations

- **8 Components:** Data (numerical/textual/geospatial), Visual elements, Interactivity (filters/zoom/drill-down), Design (palette/typography/layout), Context & annotations (titles/legends), Tools (Power BI, Tableau, D3.js, Matplotlib), Data preparation, Exploration.
- **Limitations:** Time-consuming prep on massive data, risk of misleading visuals or oversimplification, hard-to-read 3D charts, **accessibility challenges** (e.g., color blindness).
- **Future Trends:** Data storytelling, AI-augmented analytics, real-time dashboards, Self-Service BI democratization, mobile-first layouts, and **ethical visualization** (transparent and non-misleading).

## Part 3: Key Performance Indicators (KPIs / KSIs)

**KPIs** (*Key Performance Indicators*, or *Key Success Indicators*) are quantitative measures linking **strategy to execution** so organizations can detect issues early, align teams, and focus on value creation.

### Types of KPIs

| KPI Type | Description | Examples |
| --- | --- | --- |
| **Strategic KPIs** | High-level long-term company performance | ROI, net profit margin, total revenue, market share |
| **Operational KPIs** | Short-term daily/monthly tracking | Daily sales, monthly churn rate, production output |
| **Functional KPIs** | Department-specific indicators | Marketing: conversion rate; Finance: liquidity ratio; HR: staff turnover |
| **Leading KPIs** | **Predictive** early signals of future performance | Leads generated, customer inquiries, overtime worked |
| **Lagging KPIs** | Measure **past** realized outcomes | Profit margin, quarterly revenue, customer retention rate |

### Domain KPI Examples
- **Finance:** Net profit margin, liquidity ratio, turnover rate
- **Sales:** Customer Lifetime Value (**CLV**), Customer Acquisition Cost (**CAC**)
- **Marketing:** Website traffic, conversion rate, click-through rate (CTR)
- **Customers:** Satisfaction score (CSAT), loyalty rate, ticket resolution time
- **HR:** Absenteeism, employee satisfaction, turnover rate
- **IT:** System downtime, critical bugs, ticket resolution speed

### KPI Advantages vs. Limitations

- **Advantages:** Clear measurable goals, data-driven decisions over intuition, accountability/transparency, benchmarking, continuous improvement.
- **Limitations:** Costly/slow data collection & cleaning, requires continuous monitoring, **can be gamed/manipulated** if tied aggressively to bonuses (wrong incentives), and risks ignoring qualitative context.

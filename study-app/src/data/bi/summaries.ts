import type { ChapterSummary } from '../../types';

export const BI_SUMMARIES_EN: ChapterSummary[] = [
  {
    chapterId: '01.bi-fundamentals',
    chapterNumber: 1,
    title: 'Fundamentals of Business Intelligence',
    tldr: 'Business Intelligence (BI / informatique décisionnelle) transforms scattered, heterogeneous operational data into actionable insights that drive Return on Investment (ROI). A BI architecture connects Data Collection, ETL, Data Warehouses/Marts, and Visualization while cleanly separating real-time OLTP operations from historical OLAP analysis.',
    keyTakeaways: [
      'BI delivers operational facts (who, what, when, how much) via dashboards & reports; Business Analytics (BA) builds on BI to explain "why" and predict future outcomes.',
      'Production OLTP systems cannot handle BI directly (complex silos, heavy queries slow operations, no history/traceability) → 3 BI requirements: Historization, Centralization, Analysis.',
      'BI Architecture has 4 core components: (1) Data Collection, (2) ETL (Extract, Transform + surrogate keys, Load initial/incremental), (3) Storage (DW & Data Marts), (4) Analysis & Presentation.',
      'ROI = ((Gains − Cost) / Cost) × 100. BI drives ROI by reducing costs (inventory), increasing revenue (targeted offers), accelerating decisions, and lowering risk.',
      'Know the 6 leading BI tools: Power BI (Office 365/DAX), Tableau (drag-and-drop DataViz), Qlik Sense (associative data model), Looker (Google Cloud + LookML), SAP BO (enterprise SAP), Domo (cloud/mobile-first).',
    ],
    coreConcepts: [
      {
        heading: 'BI History & Advantages vs. Risks',
        points: [
          'Milestones: 1865 Devens (first use) → 1958 Luhn/IBM → 1960s–70s DSS/OLAP → 1990s IT-heavy BI → 2000s Self-Service BI → 2010s Cloud/Big Data BI → 2020s–2025 Augmented AI Analytics & real-time BI.',
          'Advantages: data-driven decisions, consolidated view, bottleneck detection, faster reporting, higher ROI.',
          'Disadvantages: high costs, technical complexity, data quality dependency, long rollout, resistance to change, information overload, centralized security risks.',
        ],
      },
      {
        heading: 'Data Warehouse vs. Data Mart & OLTP vs. OLAP',
        points: [
          'Data Warehouse: enterprise-wide (>100 GB to TB+), strategic decisions, raw + metadata + summary, >$100k, ≥1 yr on-prem.',
          'Data Mart: single functional area (<100 GB), tactical decisions, summarized data, ~$10k+, 3–6 months.',
          'OLTP: write-intensive, normalized relational, ms latency, current state (GBs), clerks/apps.',
          'OLAP: read-intensive, multidimensional cubes, periodic batches, historical (TB–PB), managers/analysts.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'OLTP vs. OLAP',
        headers: ['Aspect', 'OLTP (Transactional)', 'OLAP (Analytical)'],
        rows: [
          ['Goal', 'Process daily transactions reliably', 'Analyze aggregated trends for decisions'],
          ['Data Model', 'Normalized relational tables', 'Multidimensional (cubes, dims, measures)'],
          ['Workload', 'Write-intensive (INSERT/UPDATE/DELETE)', 'Read-intensive (complex scans/aggregates)'],
          ['Performance', 'Milliseconds (real-time)', 'Seconds/minutes to hours (batch loads)'],
          ['Storage', 'Gigabytes (current state)', 'Terabytes–Petabytes (historical)'],
        ],
      },
    ],
    examTraps: [
      'ROI calculation trap (Lab 1 FreshMart): Don\'t forget to SUBTRACT the investment cost before dividing! Gains €500k − Cost €400k = €100k net → €100k / €400k = 25% ROI (NOT 125%!).',
      'Qlik Sense\'s signature differentiator is its **associative data model**, while Looker\'s modeling language is **LookML**.',
      'BI answers "what happened" (facts/KPIs); BA builds on BI to answer "why" and predict what will happen next.',
    ],
  },
  {
    chapterId: '02.data-warehouse-fundamentals',
    chapterNumber: 2,
    title: 'Fundamentals of Data Warehouse (DW)',
    tldr: 'A Data Warehouse is Subject-Oriented, Integrated, Non-Volatile, and Historical. It flows through 4 logical layers (Sources → Staging → Storage [ODS/DW/Data Marts] → Presentation), backed by Metadata & Governance, and is deployed via Top-Down (Inmon), Bottom-Up (Kimball), or Hybrid strategies.',
    keyTakeaways: [
      '4 Inmon DW characteristics: Subject-Oriented, Integrated (Single Version of the Truth), Non-Volatile (no in-place updates/deletes — only load & query), and Historical (linked to time).',
      'Staging Area sits between sources & DW (not accessed by business users): Temporary (truncated after load) vs. Persistent (kept for audit, debugging, SCDs, reprocessing).',
      'ODS (Operational Data Store) holds integrated near real-time CURRENT operational data (e.g., active carts, fraud detection, machine sensors), unlike DW which stores long-term history.',
      'Metadata = Technical (schemas, ETL, lineage) + Business (KPIs, business definitions). Data Governance defines Owners, Stewards, and Custodians for quality & GDPR compliance.',
      'Inmon (Top-Down) builds normalized EDW first then dependent marts (strong governance, slow ROI). Kimball (Bottom-Up) builds dimensional star-schema marts first then integrates via conformed dimensions (fast wins, risk of silos). Hybrid balances both.',
    ],
    coreConcepts: [
      {
        heading: 'The 4 Logical DW Layers & 8 Staging Steps',
        points: [
          '1. Data Source Layer: OLTP DBs, ERP/CRM, flat files (CSV/JSON/XML), APIs/Kafka/IoT.',
          '2. Staging Layer (8 steps): Extraction → Profiling → Cleansing → Transformation → Validation → Integration → Intermediate Storage → Loading.',
          '3. Storage Layer: ODS (real-time current) + EDW (enterprise history) + Data Marts (departmental zoom-in).',
          '4. Presentation Layer: BI dashboards, data mining, direct SQL — the only layer business users see.',
        ],
      },
      {
        heading: 'Choosing Inmon vs. Kimball vs. Hybrid',
        points: [
          'Choose Inmon (Top-Down) when: enterprise-wide unified governance is top priority, reporting requirements change often (normalized models adapt better), skilled team & long-term budget.',
          'Choose Kimball (Bottom-Up) when: fast quick wins are required, department-specific stable reporting, smaller team & limited initial budget.',
          'Choose Hybrid when: organization needs both immediate departmental wins AND long-term centralized EDW governance.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Top-Down (Inmon) vs. Bottom-Up (Kimball) vs. Hybrid',
        headers: ['Factor', 'Top-Down (Inmon)', 'Bottom-Up (Kimball)', 'Hybrid'],
        rows: [
          ['Build Order', 'Enterprise DW → Dependent Marts', 'Departmental Marts → Integrated DW', 'Parallel EDW + Marts'],
          ['Model Style', 'Normalized (3NF) EDW', 'Denormalized Star Schemas + Conformed Dims', 'Normalized EDW + Dimensional Marts'],
          ['Speed to Value', 'Slower', 'Fast (quick wins)', 'Moderate'],
          ['Governance', 'Strong centralized', 'Decentralized (silo risk)', 'Balanced'],
          ['Upfront Cost', 'High', 'Lower / iterative', 'Phased'],
        ],
      },
    ],
    examTraps: [
      'ODS vs. DW trap: An ODS stores **current**, integrated, near real-time operational data (e.g., active hospital admissions or live fraud streams); a DW stores **long-term historical** snapshots!',
      'Temporary vs. Persistent Staging: Temporary staging tables are truncated after each batch load; Persistent staging keeps raw history for auditing, debugging, and SCD reprocessing.',
      'Inmon = Top-Down (EDW first, normalized); Kimball = Bottom-Up (Data Marts first, star schemas). Never swap the two names!',
    ],
  },
  {
    chapterId: '03.dimensional-modeling-and-scd',
    chapterNumber: 3,
    title: 'Advanced Dimensional Modeling & SCD',
    tldr: 'Dimensional modeling organizes analytical data into Fact tables (measures + foreign keys at a defined granularity) and Dimension tables (descriptive hierarchies with surrogate keys). Choose between Star, Snowflake, and Fact Constellation schemas, and track changing attributes over time with Slowly Changing Dimensions (SCD Types 0–4).',
    keyTakeaways: [
      'Fact table = numeric aggregatable measures (SUM, AVG, COUNT) + foreign keys at a chosen Granularity. Dimension table = descriptive labels, hierarchies (City → Country), and Surrogate Keys.',
      'Star Schema = 1 fact + denormalized dims (fastest queries, fewest joins, some redundancy). Snowflake = 1 fact + normalized sub-dimensions (saves space, more joins). Fact Constellation (Galaxy) = MULTIPLE fact tables sharing conformed dimensions.',
      'SCD Type 0 = fixed/never changes; Type 1 = overwrite (no history); Type 2 = new row with new surrogate key + `valid_from`/`valid_to`/`is_current` (full history); Type 3 = extra `previous_*` column (limited 1-step history); Type 4 = separate history table.',
      'Fact tables MUST ALWAYS reference the Dimension\'s **surrogate key (`sk_`)**, NOT the natural key (`nk_`), so SCD Type 2 historical facts stay linked to the exact version active at that date!',
      '5-step SCD implementation: Audit → Prioritize high-risk dims → Choose SCD type → Handle legacy (fresh vs. backfill) → Build ETL/ELT change detection (hashing) + metadata.',
    ],
    coreConcepts: [
      {
        heading: 'Fact Tables, Surrogate Keys & Schema Choices',
        points: [
          'Granularity defines what one row in the fact table represents (e.g., one line item, one daily store total, one TV interaction).',
          'Surrogate key (`sk_student`): warehouse-generated integer key insulating the DW from source key changes and uniquely identifying every SCD Type 2 version.',
          'Fact Constellation (Galaxy) is required when a domain tracks multiple business processes at different grains (e.g., University `Fact_Grades`, `Fact_TeachingHours`, `Fact_DischargeHours` sharing `Dim_Course` and `Dim_Teacher`).',
        ],
      },
      {
        heading: 'SCD Management Techniques',
        points: [
          'Batch ETL: scheduled loads, great for large volumes & audits, not real-time.',
          'CDC (Change Data Capture): real-time capture of high-frequency updates for SCD Type 2.',
          'Effective Dating: row-level `valid_from` / `valid_to` ranges — watch out for timestamp gaps or overlaps!',
        ],
      },
    ],
    comparisons: [
      {
        title: 'SCD Types 0 to 4 Quick Reference',
        headers: ['Type', 'How It Works', 'History Kept', 'Example'],
        rows: [
          ['Type 0', 'Immutable fixed attribute', 'Original only', 'Date of birth, launch date'],
          ['Type 1', 'Overwrite in place', 'None', 'Course rename, typo fix'],
          ['Type 2', 'Insert new row + new surrogate key + dates/flag', 'Full history', 'Teacher specialty, student move'],
          ['Type 3', 'Add `previous_value` column in same row', 'Current + 1 prior', 'Current vs. previous city'],
          ['Type 4', 'Current table + separate history table', 'Full audit trail', 'Fast current lookup + audit log'],
        ],
      },
    ],
    snippets: [
      {
        title: 'SCD Type 2 Update Pattern (Lab 4 — Alice Moves Paris → Lyon)',
        language: 'sql',
        code: `-- 1. Close current active row (sk_student = 1, Paris)
UPDATE Dim_Student
SET date_end = '2023-01-01', is_current = FALSE
WHERE nk_student = 101 AND is_current = TRUE;

-- 2. Insert new version (sk_student = 3, Lyon) — 2022 facts stay linked to sk_student = 1!
INSERT INTO Dim_Student (sk_student, nk_student, last_name, first_name, address, date_start, date_end, is_current)
VALUES (3, 101, 'Dupont', 'Alice', 'Lyon', '2023-01-01', NULL, TRUE);`,
      },
    ],
    examTraps: [
      'Surrogate vs. Natural Key trap (Lab 4): If `Fact_Grades` joined on `nk_student = 101`, an SCD Type 2 dimension would produce DUPLICATE rows (one for Paris, one for Lyon)! Always join on `sk_student`.',
      'Don\'t confuse SCD Type 2 (adds a NEW ROW for full history) with SCD Type 3 (adds a NEW COLUMN for only 1 previous value).',
      'Fact Constellation = Galaxy Schema = MULTIPLE fact tables sharing conformed dimensions.',
    ],
  },
  {
    chapterId: '04.etl-to-olap',
    chapterNumber: 4,
    title: 'From ETL to OLAP & Data Quality',
    tldr: 'Building a trustworthy Data Warehouse requires rigorous ETL cleaning (fixing the 5–30% dirty source records across missing, noisy, conflicting, and duplicated data — e.g., using Talend `tMap`) followed by OLAP cube operations across 3 families: Restructuring, Granularity, and Set-Based analysis.',
    keyTakeaways: [
      'Extraction: Complete (initial load / full refresh) vs. Incremental (real-time or deferred periodic) via JDBC/ODBC extractors guided by metadata.',
      '5%–30% of real-world source data has errors: Missing (ignore, constant, mean/mode), Noisy (smoothing via binning, clustering for outliers, regression), Conflicts (Structural: age vs. birthdate; Representation: date formats), Field Decoding (`M`/`F` vs. `1`/`2`; `AC`/`IN`/`SU`), Duplicated (split composite fields / merge sources).',
      'Talend ETL (Labs 5–6): `tFileInputDelimited` → `tMap` (Inner Join + `InnerJoinReject = true` to route invalid rows to XML/quarantine) → `tFileOutputDelimited` / `tFileOutputXML` / `tAggregateRow` / `tSendMail`.',
      'OLAP Restructuring (5 ops): **Rotate/Pivot** (rotate axes), **Switch** (reorder members inside a dim), **Split** (3D cube → multiple 2D tables), **Nest** (embed dims into 2D table), **Push** (move dim members into cell values).',
      'OLAP Granularity: **Roll-up** (aggregate UP hierarchy, e.g., Day → Month) vs. **Drill-down** (expand DOWN hierarchy, e.g., Region → City).',
      'OLAP Set-Based: **Slice** (fix ONE dimension to ONE value → 2D slice) vs. **Dice** (filter MULTIPLE dimensions → subcube) vs. **Join / Drill-across**.',
    ],
    coreConcepts: [
      {
        heading: 'Data Cleaning & Conflict Types',
        points: [
          'Structural conflict: two systems model the same concept with different attributes (`age` vs. `birthdate`).',
          'Representation conflict: same attribute in different formats (`YYYY-MM-DD` vs. `MM/DD/YY`).',
          'Noisy data smoothing: Binning (smooth by mean/median/boundaries), Clustering (remove outliers), Regression (fit curve).',
          'Field decoding: unify column names (`num-client` vs. `client-id`) and decode cryptic status codes (`AC`, `IN`, `SU`).',
        ],
      },
      {
        heading: 'OLAP Cube Operations Summary',
        points: [
          'Rotate/Pivot selects *faces* (axes), not members — e.g., switching main axis from Year to Product.',
          'Switch only permutes member display order within a single dimension.',
          'Roll-up reduces detail (summary); Drill-down increases detail (or adds another dimension to investigate anomalies).',
          'Slice = 1 fixed value on 1 dimension; Dice = range/multi-value filter across ≥2 dimensions.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'The 3 Families of OLAP Operations',
        headers: ['Family', 'Operations', 'What It Does'],
        rows: [
          ['Restructuring', 'Rotate/Pivot, Switch, Split, Nest, Push', 'Changes layout/perspective of the cube'],
          ['Granularity', 'Roll-up, Drill-down', 'Navigates up (summarize) or down (detail) hierarchies'],
          ['Set-Based', 'Slice, Dice, Join (Drill-across)', 'Filters to a 2D slice, extracts a subcube, or combines cubes'],
        ],
      },
    ],
    examTraps: [
      'Slice vs. Dice trap: **Slice** fixes **ONE** dimension to a single value (producing a 2D slice); **Dice** filters across **MULTIPLE** dimensions (producing a smaller subcube)!',
      'Structural vs. Representation conflict: `age` vs. `birthdate` is **Structural**; `24/02/2011` vs. `02/24/2011` is **Representation**.',
      'In Talend `tMap` (Lab 5), setting `Join Model = Inner Join` and `InnerJoinReject = true` on a second output stream cleanly quarantines unmatched records!',
    ],
  },
  {
    chapterId: '05.visualization-and-kpis',
    chapterNumber: 5,
    title: 'Advanced Visualization, Power BI & KPIs',
    tldr: 'Dashboards turn prepared data into "at-a-glance" decisions across 4 levels (Analytical, Operational, Strategic, Tactical). High-impact visualization requires Clarity, Flexibility, Responsiveness, matching the right chart to the data, avoiding clutter, and tracking balanced Leading & Lagging KPIs (e.g., via Power Query & DAX in Power BI).',
    keyTakeaways: [
      '4 Dashboard Types: **Analytical** (historical "why", analysts), **Operational** (real-time daily monitoring), **Strategic** (long-term simple macro KPIs for executives), **Tactical** (short-term bridge for middle managers, e.g., marketing campaigns).',
      '3 Pillars of High-Performance Dashboards: **Clarity** (hierarchy, right chart, no clutter), **Flexibility** (interactive filters/slicers/drill-down), **Responsiveness** (desktop/tablet/mobile).',
      '4 Design Pitfalls: Information overload, lack of visual hierarchy, inconsistent/misleading visuals (same color for good & bad, 3D distortion, non-zero axis), ignoring user context.',
      'Chart selection: Line (trends over time), Bar (category comparisons), Histogram (frequency distribution), Heatmap (density/correlation), Treemap (hierarchical proportions), Funnel (sequential drop-offs), Gauge (single KPI), Pie (few proportions only).',
      'KPIs: Strategic (ROI, margin), Operational (daily sales, churn), Functional (HR turnover, conversion rate), **Leading** (predictive early signals: leads, inquiries) vs. **Lagging** (past results: quarterly revenue, retention).',
      'Power BI workflow (Lab 7): Get Data → **Transform Data** (Power Query: split columns, headers, fix types) → Close & Apply → **DAX Measures** (`Revenue = SUM(...)`) → Visuals + Slicers + Conditional Formatting Gradient + Storytelling.',
    ],
    coreConcepts: [
      {
        heading: 'Chart Selection Pitfalls & Ethics',
        points: [
          'Area charts mislead if the Y-axis does NOT start at 0.',
          'Funnel charts ONLY work for sequential multi-stage pipelines (e.g., sales conversion).',
          'Pie charts fail when there are many small/similar slices — use a Bar chart instead.',
          'Always consider accessibility (color blindness) and ethical, non-misleading visual scales.',
        ],
      },
      {
        heading: 'KPI Benefits, Risks & Power BI DAX',
        points: [
          'KPI risks: heavy data prep, requires ongoing monitoring, **gaming/manipulation** when overly tied to bonuses, missing qualitative context.',
          'Sales KPIs: **CLV** (Customer Lifetime Value) & **CAC** (Customer Acquisition Cost).',
          'In Power BI (Lab 7), prefer **DAX Measures** over raw columns so KPIs recalculate dynamically with slicers; aggregate Line Charts by Month instead of Day to avoid "zigzag" noise.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Leading vs. Lagging KPIs',
        headers: ['Type', 'Orientation', 'Purpose', 'Examples'],
        rows: [
          ['Leading KPI', 'Forward-looking (predictive)', 'Early signals of future performance', 'Leads generated, customer inquiries, overtime'],
          ['Lagging KPI', 'Backward-looking (results)', 'Measures outcomes already achieved', 'Profit margin, quarterly revenue, retention rate'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Power BI DAX Measures (Lab 7)',
        language: 'sql',
        code: `Revenue = SUM(Feuil1[Ventes])
Total Margin = SUM(Feuil1[Profit])
-- Conditional Formatting Gradient on Treemap: Min = Red (losses), Center = 0 (gray), Max = Green (profits)`,
      },
    ],
    examTraps: [
      'Leading vs. Lagging KPI trap: Quarterly revenue and customer retention are **Lagging** (past outcomes); number of new leads or customer inquiries are **Leading** (predictive early signals)!',
      'Tactical vs. Operational dashboards: Operational = real-time daily monitoring (open tickets now); Tactical = short-term campaign/project execution bridging strategy and field work for middle managers.',
      'In Power BI (Lab 7), always click **Transform Data** (Power Query) BEFORE clicking Load so you fix delimiters, headers, and data types first!',
    ],
  },
];

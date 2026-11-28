import type { SubjectBundle } from '../types';
import { CHAPTERS as BIG_DATA_CHAPTERS } from './chapters';
import { CHAPTER_SUMMARIES as BIG_DATA_SUMMARIES_EN } from './summaries';
import { CHAPTER_SUMMARIES_FR as BIG_DATA_SUMMARIES_FR } from './summaries.fr';
import { COURSES_FR as BIG_DATA_COURSES_FR } from './coursesFr';
import { FLASHCARDS as BIG_DATA_FLASHCARDS } from './flashcards';
import { MCQ_QUESTIONS as BIG_DATA_MCQS } from './mcqs';

import { BI_CHAPTERS } from './bi/chapters';
import { BI_SUMMARIES_EN } from './bi/summaries';
import { BI_SUMMARIES_FR } from './bi/summaries.fr';
import { BI_COURSES_FR } from './bi/courses.fr';
import { BI_FLASHCARDS } from './bi/flashcards';
import { BI_MCQS } from './bi/mcqs';

import { DS_CHAPTERS } from './ds/chapters';
import { DS_SUMMARIES_EN } from './ds/summaries';
import { DS_SUMMARIES_FR } from './ds/summaries.fr';
import { DS_COURSES_FR } from './ds/courses.fr';
import { DS_FLASHCARDS } from './ds/flashcards';
import { DS_MCQS } from './ds/mcqs';

import { DB_CHAPTERS } from './db/chapters';
import { DB_SUMMARIES_EN } from './db/summaries';
import { DB_SUMMARIES_FR } from './db/summaries.fr';
import { DB_COURSES_FR } from './db/courses.fr';
import { DB_FLASHCARDS } from './db/flashcards';
import { DB_MCQS } from './db/mcqs';

import { DV_CHAPTERS } from './dv/chapters';
import { DV_SUMMARIES_EN } from './dv/summaries';
import { DV_SUMMARIES_FR } from './dv/summaries.fr';
import { DV_COURSES_FR } from './dv/courses.fr';
import { DV_FLASHCARDS } from './dv/flashcards';
import { DV_MCQS } from './dv/mcqs';

export const SUBJECTS: SubjectBundle[] = [
  {
    id: 'big-data',
    slotNumber: 1,
    name: 'Big Data Framework',
    shortName: 'Big Data',
    description:
      'Cloud-native distributed platforms on Kubernetes: Docker/K8s, Ceph & S3 Object Storage, DuckDB, Medallion & dbt, Apache Spark, Iceberg, Polaris, Trino, and Apache Hop.',
    accent: 'from-indigo-500 to-violet-600',
    icon: 'database',
    status: 'active',
    topics: ['Kubernetes', 'S3 / Ceph', 'DuckDB & dbt', 'Spark & Catalyst', 'Iceberg & Polaris', 'Trino & Hop'],
    chapters: BIG_DATA_CHAPTERS,
    summariesEn: BIG_DATA_SUMMARIES_EN,
    summariesFr: BIG_DATA_SUMMARIES_FR,
    coursesFr: BIG_DATA_COURSES_FR,
    flashcards: BIG_DATA_FLASHCARDS,
    mcqs: BIG_DATA_MCQS,
    starterPrompts: [
      'Compare Trino vs Apache Spark — when should I pick each on an exam question?',
      'Explain Apache Iceberg hidden partitioning, metadata hierarchy, and why DELETE does not immediately satisfy GDPR.',
      'Why is reduceByKey faster than groupByKey, and why are Python UDFs slow in PySpark?',
      'Trace the Apache Polaris RBAC chain and explain how credential vending secures S3.',
      'What are the most likely trick questions across Kubernetes, Object Storage, DuckDB, dbt, and Apache Hop?',
      'Quiz me with 3 open-ended exam questions on Medallion architecture & idempotency.',
    ],
  },
  {
    id: 'business-intelligence',
    slotNumber: 2,
    name: 'Business Intelligence',
    shortName: 'Business Intel',
    description:
      'Decision support systems, OLTP vs OLAP, Data Warehouse layers & Inmon/Kimball strategies, Star/Snowflake/Constellation schemas, SCD Types 0–4, ETL cleaning (Talend), OLAP cube ops, Power BI & KPIs.',
    accent: 'from-emerald-500 to-teal-600',
    icon: 'barchart',
    status: 'active',
    topics: ['OLTP vs OLAP', 'Inmon vs Kimball', 'Star / Snowflake / Galaxy', 'SCD Types 0–4', 'Talend & Cube Ops', 'Power BI & KPIs'],
    chapters: BI_CHAPTERS,
    summariesEn: BI_SUMMARIES_EN,
    summariesFr: BI_SUMMARIES_FR,
    coursesFr: BI_COURSES_FR,
    flashcards: BI_FLASHCARDS,
    mcqs: BI_MCQS,
    starterPrompts: [
      'Compare Bill Inmon (Top-Down) vs Ralph Kimball (Bottom-Up) vs Hybrid Data Warehouse strategies.',
      'Explain SCD Types 0, 1, 2, 3, and 4 — and why Fact tables MUST use surrogate keys instead of natural keys.',
      'Explain all OLAP cube operations: Slice vs Dice, Roll-up vs Drill-down, Pivot, Switch, Split, Nest, Push.',
      'Compare the 4 types of Dashboards and explain Leading vs Lagging KPIs with examples.',
      'Walk me through how to calculate BI ROI (FreshMart case) and Talend tMap InnerJoinReject.',
      'Quiz me with 3 tough Business Intelligence exam questions (with detailed answers).',
    ],
  },
  {
    id: 'data-science',
    slotNumber: 3,
    name: 'Data Science & AI',
    shortName: 'Data Science',
    description:
      'AI strategy & GenAI vs Classical ML, RAG/Agents & Build vs Buy, CRISP-DM & Feature Engineering, Supervised ML & DALEX XAI, Deep Learning (MLP, CNN, LSTM, Transformers), K-Means/PCA, MLOps & EU AI Act.',
    accent: 'from-violet-500 to-fuchsia-600',
    icon: 'brain',
    status: 'active',
    topics: ['GenAI & RAG', 'CRISP-DM & EDA', 'XGBoost & DALEX', 'MLP / CNN / LLM', 'K-Means & PCA', 'MLOps & AI Act'],
    chapters: DS_CHAPTERS,
    summariesEn: DS_SUMMARIES_EN,
    summariesFr: DS_SUMMARIES_FR,
    coursesFr: DS_COURSES_FR,
    flashcards: DS_FLASHCARDS,
    mcqs: DS_MCQS,
    starterPrompts: [
      'Compare Generative AI vs Classical ML, and explain when to use RAG, AI Agents, or Build vs Buy.',
      'Explain CRISP-DM, IQR outlier handling, SMOTE, and why Target Encoding causes Data Leakage if fitted before splitting.',
      'Explain DALEX global vs local explainability and why Linear Regression missed the U-shaped construction_year pattern.',
      'Walk me through MLP parameter counting (2->16->16->1 = 337), ReLU, Backpropagation, Adam, and Dropout.',
      'Compare CNN, LSTM (3 gates), and Transformers (BERT vs GPT) + Transfer Learning.',
      'Explain Data Drift vs Concept Drift, EU AI Act 4 risk tiers, and Demographic Parity vs Equal Opportunity.',
    ],
  },
  {
    id: 'data-base',
    slotNumber: 4,
    name: 'Advanced Databases',
    shortName: 'Databases',
    description:
      'Relational Model, DDL & Views, Hard SQL Queries (3VL/NULL, Anti-Joins, Relational Division, ONLY_FULL_GROUP_BY & Bag Algebra), Constraints & Triggers, Transactions/Isolation/Deadlocks/JDBC, SQL/PSM & Oracle PL/SQL.',
    accent: 'from-amber-500 to-orange-600',
    icon: 'cpu',
    status: 'active',
    topics: ['3VL & Hard SQL', 'Relational Division', 'Constraints & Triggers', 'ACID & Isolation', 'SQL/PSM Cursors', 'Oracle PL/SQL'],
    chapters: DB_CHAPTERS,
    summariesEn: DB_SUMMARIES_EN,
    summariesFr: DB_SUMMARIES_FR,
    coursesFr: DB_COURSES_FR,
    flashcards: DB_FLASHCARDS,
    mcqs: DB_MCQS,
    starterPrompts: [
      'Explain why EID NOT IN (SELECT MGR FROM EMP) returns 0 rows in company.sql, and show how to fix it.',
      'Contrast "departments with NO emp < 1000", "ONLY emps < 1000", and "ALL OF the emps < 1000" with exact SQL queries.',
      'Walk me through both SQL methods for Relational Division (employees with a mission in ALL cities listed in MISSION).',
      'Why does DELETE threaten AVG(SAL) <= 5000, and why does CHECK(SAL > 0) NOT forbid NULL?',
      'Explain Dirty vs Non-Repeatable vs Phantom reads, Sally & Joe interleaving, Deadlocks (Error 1213), and JDBC transaction rules.',
      'Compare SQL/PSM (MySQL) vs Oracle PL/SQL syntax side-by-side (triggers, :NEW, FK-chain ban, cursors, %ROWTYPE).',
    ],
  },
  {
    id: 'data-visualization',
    slotNumber: 5,
    name: 'Data Visualization',
    shortName: 'Data Viz',
    description:
      'Reproducible Python environments (uv, lockfiles, kernels), visual encodings & distributions (Matplotlib, boxplots, chart redesign), Olist visual analysis & Data Briefs (Knaflic, Simpson\'s Paradox), and interactive Streamlit apps (caching, session_state, safeguards).',
    accent: 'from-cyan-500 to-blue-600',
    icon: 'cloud',
    status: 'active',
    topics: ['uv & Kernels', 'Matplotlib & Boxplots', 'Olist & Briefs', 'Simpson Paradox', 'Streamlit Cache', 'session_state & Guards'],
    chapters: DV_CHAPTERS,
    summariesEn: DV_SUMMARIES_EN,
    summariesFr: DV_SUMMARIES_FR,
    coursesFr: DV_COURSES_FR,
    flashcards: DV_FLASHCARDS,
    mcqs: DV_MCQS,
    starterPrompts: [
      'Compare pyproject.toml, uv.lock, and .venv/ — and explain how to fix a terminal vs Jupyter kernel mismatch.',
      'Explain all 4 flaws of the misleading Iris sepal chart and how boxplots differ from histograms.',
      'Walk me through Olist calendar-day lateness, Simpson\'s Paradox, Knaflic\'s 5 brief gestures, and The Economist audit.',
      'Compare @st.cache_data vs @st.cache_resource vs st.session_state vs local variables in Streamlit.',
      'Explain the Streamlit reset-filters pattern (filters_version + on_click) and why st.warning + st.stop() protects small samples.',
      'Quiz me with 5 tough Data Visualization & Streamlit exam questions.',
    ],
  },
];

export const ACTIVE_SUBJECTS = SUBJECTS.filter((s) => s.status === 'active');
export const SUBJECT_BY_ID = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));

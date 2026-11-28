import type { ChapterMeta } from '../../types';

export const BI_CHAPTERS: ChapterMeta[] = [
  {
    id: '01.bi-fundamentals',
    number: 1,
    shortTitle: 'BI Fundamentals',
    title: 'Fundamentals of Business Intelligence',
    accent: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    tags: ['BI vs BA', 'ROI', 'BI Tools', 'DW vs DM', 'OLTP vs OLAP'],
  },
  {
    id: '02.data-warehouse-fundamentals',
    number: 2,
    shortTitle: 'DW Architecture',
    title: 'Fundamentals of Data Warehouse (DW)',
    accent: 'from-blue-500 to-cyan-600',
    badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    tags: ['4 DW Traits', 'Staging & ODS', 'Metadata', 'Inmon vs Kimball', 'Hybrid'],
  },
  {
    id: '03.dimensional-modeling-and-scd',
    number: 3,
    shortTitle: 'Schemas & SCD',
    title: 'Advanced Dimensional Modeling & SCD',
    accent: 'from-violet-500 to-purple-600',
    badge: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
    tags: ['Star', 'Snowflake', 'Constellation', 'SCD 0–4', 'Surrogate Keys'],
  },
  {
    id: '04.etl-to-olap',
    number: 4,
    shortTitle: 'ETL & OLAP Ops',
    title: 'From ETL to OLAP & Data Quality',
    accent: 'from-amber-500 to-orange-600',
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    tags: ['Data Cleaning', 'Talend tMap', 'Pivot/Split/Nest', 'Roll-up/Drill-down', 'Slice & Dice'],
  },
  {
    id: '05.visualization-and-kpis',
    number: 5,
    shortTitle: 'Dashboards & KPIs',
    title: 'Advanced Visualization, Power BI & KPIs',
    accent: 'from-rose-500 to-pink-600',
    badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    tags: ['4 Dashboard Types', 'Chart Selector', 'Power BI / DAX', 'Leading vs Lagging KPIs'],
  },
];

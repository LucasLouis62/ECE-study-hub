import type { ChapterMeta } from '../../types';

export const DV_CHAPTERS: ChapterMeta[] = [
  {
    id: '01.dv-foundations-environments',
    number: 1,
    shortTitle: 'Environments',
    title: 'Visual Thinking & Reproducible Python Workspaces',
    accent: 'from-cyan-500 to-sky-600',
    badge: 'Module 01',
    tags: ['uv & Lockfiles', 'Kernels vs Terminal', 'Portable Paths', 'Denominators'],
  },
  {
    id: '02.dv-charts-distributions-redesign',
    number: 2,
    shortTitle: 'Charts & Audit',
    title: 'Chart Encodings, Distributions & Redesigning Charts',
    accent: 'from-sky-500 to-indigo-600',
    badge: 'Module 02',
    tags: ['ax.bar vs ax.hist', 'Boxplots & IQR', 'Zero Baseline', 'Sorting Labels'],
  },
  {
    id: '03.dv-visual-analysis-briefs',
    number: 3,
    shortTitle: 'Briefs & Olist',
    title: 'Visual Analysis, Testing Claims & Data Briefs',
    accent: 'from-indigo-500 to-purple-600',
    badge: 'Module 03',
    tags: ['Knaflic Context', 'Simpson Paradox', '5 Brief Gestures', 'Economist Audit'],
  },
  {
    id: '04.dv-streamlit-architecture-cache',
    number: 4,
    shortTitle: 'Streamlit Core',
    title: 'Streamlit Execution Model, logic.py & Caching',
    accent: 'from-rose-500 to-red-600',
    badge: 'Module 04',
    tags: ['Top-Down Rerun', 'logic.py Split', '@st.cache_data', '@st.cache_resource'],
  },
  {
    id: '05.dv-streamlit-filters-layout',
    number: 5,
    shortTitle: 'Filters & KPIs',
    title: 'Streamlit Filters, session_state Reset & Safeguards',
    accent: 'from-pink-500 to-rose-600',
    badge: 'Module 05',
    tags: ['Widgets & Keys', 'session_state Reset', 'st.tabs & st.metric', 'st.stop Guard'],
  },
];

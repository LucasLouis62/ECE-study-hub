# ECE Study Hub — ING4 Exam Revision Platform

An all-in-one, multi-subject web study platform built for **ECE ING4** final exam preparation. Designed with a clean, low-glare interface (Dark & matte Light modes), static **English / French (`FR ON/OFF`)** translations, spaced-repetition flashcards, timed mock exams with `/20` grading, cheat sheets, and a course-aware **Gemini AI Tutor**.

---

## Subjects Included (5 / 5)

| # | Subject | Modules | Flashcards | MCQs | Core Topics |
| :-: | :--- | :-: | :-: | :-: | :--- |
| 01 | **Big Data Framework** | 11 | 95 | 86 | Kubernetes, S3/Ceph, DuckDB, Medallion & dbt, Apache Spark, Iceberg, Polaris, Trino, Apache Hop |
| 02 | **Business Intelligence** | 5 | 39 | 40 | OLTP vs OLAP, Inmon vs Kimball, Star/Snowflake/Constellation, SCD 0–4, Talend ETL, Cube Ops, Power BI & KPIs |
| 03 | **Data Science & AI** | 7 | 35 | 38 | GenAI & RAG, CRISP-DM & Feature Engineering, XGBoost & DALEX XAI, MLP/CNN/LSTM/Transformers, PCA/K-Means, MLOps & EU AI Act |
| 04 | **Advanced Databases** | 6 | 45 | 55 | Relational Model & DDL, Hard SQL (3VL/NULL, Anti-Joins, Relational Division, `ONLY_FULL_GROUP_BY`, Bag Algebra), Constraints/Triggers, ACID/Isolation/Deadlocks/JDBC, SQL/PSM, Oracle PL/SQL |
| 05 | **Data Visualization** | 5 | 32 | 35 | Reproducible Python (`uv`, lockfiles, kernels), Matplotlib Encodings & Boxplots, Olist Analysis, Simpson's Paradox, Knaflic Data Briefs, Streamlit Caching & `session_state` |
| | **Total** | **34** | **246** | **254** | |

---

## Key Features

- **Courses & Labs Markdown Reader:** Compiled Markdown viewer with syntax highlighting, table of contents, reading progress (`Mark Read`), personal per-chapter notes, and a live Markdown sandbox.
- **Instant French / English Toggle (`FR ON/OFF`):** Static French translations for all course modules and summaries (persisted in `localStorage`).
- **High-Yield Course Resumes:** Concise module summaries with TL;DR, key takeaways, comparison tables, code snippets, exam traps, and a printable study pack.
- **Spaced-Repetition Flashcards:** 3D flip cards with `Again / Hard / Good / Easy` ratings, keyboard shortcuts (`Space`, `←/→`, `1–4`), shuffle, and mastery tracking.
- **Interactive MCQ & Timed Mock Exam Simulator:** Practice mode (with chapter filter, **Hard Only** toggle, missed-only filter, formatted SQL/Python code blocks, and detailed explanations) + Timed Mock Exam with countdown timer, flag-for-review, and `/20` French grading.
- **1-Page Exam Survival Cheat Sheets:** Print-ready single-page reference sheets tailored to each subject.
- **Course-Aware Gemini AI Tutor:** Retrieves relevant course context automatically, supports either a server-side `.env` key or a browser-stored Gemini API key, and includes an offline smart course-search fallback.
- **Study Ergonomics:** Global search (`Ctrl+K`), built-in 25/5 Pomodoro timer, exam countdown, Weak Spots Radar, and Dark / low-glare Light mode.

---

## Quick Start (Local Development)

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)

### Run Locally
```bash
git clone https://github.com/LucasLouis62/ECE-study-hub.git
cd ECE-study-hub/study-app
npm install
npm run dev
```

Open **http://localhost:5173/** in your browser.

*(On Windows, you can also double-click `launch-study-app.bat` from the repository root after running `npm install`.)*

---

## Configuring the Gemini AI Tutor (Optional)

You can configure a free Google AI Studio key in either of two ways:
1. **In the UI:** Open the **AI Tutor** tab → click **Settings** → paste your Gemini API key (stored locally in your browser's `localStorage` only).
2. **Server-side (local dev):** Copy `study-app/.env.example` to `study-app/.env` and set:
   ```env
   GEMINI_API_KEY=your_key_here
   ```

---

## Deploying Online (Vercel / Netlify)

1. Import `LucasLouis62/ECE-study-hub` on [Vercel](https://vercel.com/) or [Netlify](https://www.netlify.com/).
2. Configure the build settings:
   - **Root Directory:** `study-app`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

All lightweight course Markdown files (`*.md`) are included in the repository while heavy original PDFs, HTMLs, slides, and notebooks remain gitignored.

---

## Repository Structure

```text
ECE-study-hub/
├── README.md
├── .gitignore
├── launch-study-app.bat
├── ece-bigdata-2026-fall-main/   # Lightweight course & lab Markdown files (*.md only)
└── study-app/                    # Vite + React 19 + TypeScript + Tailwind CSS v4 app
    ├── vite-plugin-course-files.ts
    ├── src/
    │   ├── components/           # Portal, Dashboard, Reader, Resumes, Flashcards, MCQ, CheatSheet, AI Tutor
    │   ├── data/                 # Per-subject chapters, EN/FR summaries, FR courses, flashcards, MCQs
    │   └── utils/                # LocalStorage persistence & RAG AI Tutor helpers
    └── package.json
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Build & Tooling:** Vite 6 + custom virtual module plugin (`vite-plugin-course-files.ts`)
- **Markdown:** `react-markdown`, `remark-gfm`, `rehype-highlight`

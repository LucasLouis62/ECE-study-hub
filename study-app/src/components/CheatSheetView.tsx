import React from 'react';
import { Printer, Layers, Terminal, Cpu, ShieldCheck, AlertOctagon, BarChart3, Brain } from 'lucide-react';
import type { SubjectBundle } from '../types';

interface CheatSheetViewProps {
  subject: SubjectBundle;
}

export const CheatSheetView: React.FC<CheatSheetViewProps> = ({ subject }) => {
  if (subject.isCustom) {
    const allTraps = subject.summariesEn.flatMap((s) =>
      s.examTraps.map((trap) => ({ mod: s.chapterNumber, title: s.title, trap }))
    );
    const allSnippets = subject.summariesEn.flatMap((s) =>
      (s.snippets || []).map((sn) => ({ mod: s.chapterNumber, ...sn }))
    );

    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-5 flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{subject.name} — Exam Survival Cheat Sheet</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Auto-compiled 1-page reference across all {subject.chapters.length} custom modules stored in IndexedDB.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Cheat Sheet
          </button>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subject.summariesEn.map((s) => (
            <div
              key={s.chapterId}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 space-y-2"
            >
              <div className="text-[11px] font-mono uppercase font-bold text-indigo-600 dark:text-indigo-400">
                Module {String(s.chapterNumber).padStart(2, '0')} · {s.title}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{s.tldr}</p>
              {s.keyTakeaways.length > 0 && (
                <ul className="text-xs text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1 pt-1">
                  {s.keyTakeaways.slice(0, 4).map((k, idx) => (
                    <li key={idx}>{k}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>

        {allSnippets.length > 0 && (
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-5 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-500" /> Key Formulas &amp; Code Snippets
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {allSnippets.slice(0, 6).map((sn, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="text-[11px] font-mono font-bold text-slate-500">
                    M{String(sn.mod).padStart(2, '0')} · {sn.title}
                  </div>
                  <pre className="p-3 rounded-xs bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto">
                    <code>{sn.code}</code>
                  </pre>
                </div>
              ))}
            </div>
          </section>
        )}

        {allTraps.length > 0 && (
          <section className="bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 rounded-sm p-6 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2 text-rose-700 dark:text-rose-400">
              <AlertOctagon className="w-5 h-5" /> Exam Traps to Watch Out For
            </h2>
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs md:text-sm text-rose-950 dark:text-rose-200 list-decimal list-inside">
              {allTraps.slice(0, 10).map((t, idx) => (
                <li key={idx}>
                  <strong>M{String(t.mod).padStart(2, '0')}:</strong> {t.trap}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    );
  }

  if (subject.id === 'data-visualization') {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Data Visualization — Exam Survival Cheat Sheet</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              One-page reference across all 5 modules (uv environments, Matplotlib encodings &amp; boxplots, Olist &amp; Knaflic briefs, Streamlit caching, session_state &amp; guards).
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Cheat Sheet
          </button>
        </div>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-500" /> Essential uv, Pandas &amp; Streamlit Snippets
            </h3>
            <div className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono space-y-1.5 overflow-x-auto">
              <div className="text-cyan-400 font-bold"># Reproducible Environments (Share pyproject.toml + uv.lock, NEVER .venv/)</div>
              <div>uv lock &amp;&amp; uv sync --locked &amp;&amp; uv run streamlit run app.py</div>
              <div className="text-emerald-400 font-bold pt-1"># Safe Sorting &amp; Calendar-Day Lateness</div>
              <div>ordered = s.sort_values(); ax.barh(ordered.index, ordered.to_numpy())</div>
              <div>gap = (delivered.dt.normalize() - estimated.dt.normalize()).dt.days</div>
              <div className="text-amber-400 font-bold pt-1"># Streamlit Reset Pattern &amp; Small-Sample Guard</div>
              <div>if &quot;v&quot; not in st.session_state: st.session_state.v = 0</div>
              <div>if len(sel) &lt; MIN_ORDERS: st.warning(&quot;Too few&quot;); st.stop()</div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-500" /> Streamlit Storage &amp; Caching Matrix
            </h3>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="p-2">Mechanism</th>
                  <th className="p-2">Lifetime / Scope</th>
                  <th className="p-2">Use For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr><td className="p-2 font-mono font-bold">Local var</td><td className="p-2">1 rerun only</td><td className="p-2">Intermediate values</td></tr>
                <tr><td className="p-2 font-mono font-bold">st.session_state</td><td className="p-2">1 browser session (private)</td><td className="p-2">Reset counter, UI state</td></tr>
                <tr><td className="p-2 font-mono font-bold">@st.cache_data</td><td className="p-2">Server (shared, returns COPY)</td><td className="p-2">CSV loads, DataFrames</td></tr>
                <tr><td className="p-2 font-mono font-bold">@st.cache_resource</td><td className="p-2">Server (shared, SAME object)</td><td className="p-2">DB conn, ML model, API</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <AlertOctagon className="w-5 h-5" /> Top 8 Data Visualization &amp; Streamlit Exam Traps
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs md:text-sm text-rose-950 dark:text-rose-200 list-decimal list-inside">
            <li><strong>Never sort values without labels:</strong> <code>np.sort(s.to_numpy())</code> detaches bars from category names! Use <code>s.sort_values()</code>.</li>
            <li><strong>Zero baseline on magnitude bars:</strong> Cropping <code>ylim</code> turns 1.3&times; into &quot;4&times; bigger&quot;.</li>
            <li><strong>Boxplot whiskers &ne; Confidence Intervals:</strong> Whiskers are extreme points within <code>1.5 &times; IQR</code>; boxplots hide <code>n</code> and multiple peaks.</li>
            <li><strong>Grain &amp; Dates (Olist):</strong> Never join <code>order_items</code> before order averages; normalize dates before subtracting!</li>
            <li><strong>5 Brief Gestures:</strong> Claim title, grey + 1 accent color, annotation, declutter spines/labels, source + <code>n</code>.</li>
            <li><strong><code>st.set_page_config</code> first:</strong> Must be the very first Streamlit call; launch via <code>uv run streamlit run app.py</code>.</li>
            <li><strong>Cache traps:</strong> Shared across ALL users (no private data!), blind to <code>logic.py</code> edits (press <code>C</code>), cache loading ONLY (not filter combos).</li>
            <li><strong>Guarded <code>session_state</code> + <code>st.stop()</code>:</strong> Always wrap init in <code>if key not in st.session_state</code>; justify <code>MIN_ORDERS</code> via <code>2 &times; std / sqrt(n)</code>.</li>
          </ol>
        </section>
      </div>
    );
  }

  if (subject.id === 'data-base') {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Advanced Databases — SQL Exam Survival Cheat Sheet</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              One-page reference across all 6 modules + labs (DDL/Keys, 3VL & Advanced SQL, Constraints/Triggers, Transactions/Isolation, SQL/PSM & Oracle PL/SQL).
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Cheat Sheet
          </button>
        </div>

        {/* SQL Execution Order & Query Blueprints */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Terminal className="w-5 h-5" /> SQL Logical Execution Order & Must-Memorize Query Patterns
          </h2>
          <div className="p-3.5 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono leading-relaxed overflow-x-auto">
            <div className="text-amber-400 font-bold"># Logical Evaluation Order (vs Written: SELECT-FROM-WHERE-GROUP BY-HAVING-ORDER BY)</div>
            <div>1. FROM / JOIN  →  2. WHERE (rows, TRUE only)  →  3. GROUP BY  →  4. HAVING (groups)  →  5. SELECT  →  6. DISTINCT  →  7. ORDER BY</div>
            <div className="text-emerald-400 font-bold pt-2"># 1. Relational Division (&quot;Mission in ALL cities&quot;)</div>
            <div>SELECT e.* FROM EMP e WHERE NOT EXISTS (SELECT 1 FROM MISSION c WHERE NOT EXISTS (SELECT 1 FROM MISSION m WHERE m.EID=e.EID AND m.MLOC=c.MLOC));</div>
            <div className="text-sky-400 font-bold pt-2"># 2. Self Anti-Join Max (No MAX/Subquery)  &amp;  Zero-Count Grid</div>
            <div>SELECT e.ENAME FROM EMP e LEFT JOIN EMP h ON h.SAL &gt; e.SAL WHERE h.EID IS NULL AND e.SAL IS NOT NULL;</div>
            <div>SELECT d.DNAME, j.JOB, COUNT(e.EID) FROM DEPT d CROSS JOIN (SELECT DISTINCT JOB FROM EMP) j LEFT JOIN EMP e ON e.DID=d.DID AND e.JOB=j.JOB GROUP BY d.DID, d.DNAME, j.JOB;</div>
          </div>
        </section>

        {/* Isolation Matrix + PSM vs PL/SQL */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-500" /> Isolation Levels Matrix (C4)
            </h3>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="p-2">Level</th>
                  <th className="p-2">Dirty</th>
                  <th className="p-2">Fuzzy</th>
                  <th className="p-2">Phantom</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr><td className="p-2 font-bold">READ UNCOMMITTED</td><td className="p-2 text-rose-500">Possible</td><td className="p-2 text-rose-500">Possible</td><td className="p-2 text-rose-500">Possible</td></tr>
                <tr><td className="p-2 font-bold">READ COMMITTED</td><td className="p-2 text-emerald-500">No</td><td className="p-2 text-rose-500">Possible</td><td className="p-2 text-rose-500">Possible</td></tr>
                <tr><td className="p-2 font-bold">REPEATABLE READ*</td><td className="p-2 text-emerald-500">No</td><td className="p-2 text-emerald-500">No</td><td className="p-2 text-amber-500">Possible (std)</td></tr>
                <tr><td className="p-2 font-bold">SERIALIZABLE</td><td className="p-2 text-emerald-500">No</td><td className="p-2 text-emerald-500">No</td><td className="p-2 text-emerald-500">No (Serial!)</td></tr>
              </tbody>
            </table>
            <p className="text-[11px] text-slate-500">*InnoDB default. Isolation level is PERSONAL (governs what YOUR tx sees). DDL triggers IMPLICIT COMMIT!</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-500" /> SQL/PSM (MySQL) vs Oracle PL/SQL (C5–C6)
            </h3>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="p-2">Feature</th>
                  <th className="p-2">SQL/PSM / MySQL</th>
                  <th className="p-2">Oracle PL/SQL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                <tr><td className="p-2 font-sans font-bold">Params</td><td className="p-2">IN b CHAR(20) / INOUT</td><td className="p-2">b IN R.x%TYPE / IN OUT</td></tr>
                <tr><td className="p-2 font-sans font-bold">Assign / If</td><td className="p-2">SET x = y; / ELSEIF</td><td className="p-2">x := y; / ELSIF</td></tr>
                <tr><td className="p-2 font-sans font-bold">Cursor</td><td className="p-2">DECLARE c CURSOR FOR</td><td className="p-2">CURSOR c IS ...;</td></tr>
                <tr><td className="p-2 font-sans font-bold">Exit Loop</td><td className="p-2">IF NotFound LEAVE</td><td className="p-2">EXIT WHEN c%NOTFOUND;</td></tr>
                <tr><td className="p-2 font-sans font-bold">Trigger</td><td className="p-2">NEW.x / OLD.x</td><td className="p-2">:NEW.x (body), NEW.x (WHEN)</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Top 10 Killer SQL Exam Traps */}
        <section className="bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <AlertOctagon className="w-5 h-5" /> Top 10 Killer Advanced Databases Exam Traps
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs md:text-sm text-rose-950 dark:text-rose-200 list-decimal list-inside">
            <li><strong>NOT IN + NULL = 0 Rows:</strong> <code>EID NOT IN (SELECT MGR FROM EMP)</code> returns 0 rows because KING has <code>MGR=NULL</code>! Use <code>NOT EXISTS</code> or filter <code>IS NOT NULL</code>.</li>
            <li><strong>CHECK Passes on NULL:</strong> <code>CHECK(SAL &gt; 0)</code> accepts <code>NULL</code> (<code>UNKNOWN</code> passes; only <code>FALSE</code> fails)! Always pair with <code>NOT NULL</code>.</li>
            <li><strong>LEFT JOIN Filter Placement:</strong> Filtering right-table columns in <code>WHERE</code> turns <code>LEFT JOIN</code> into <code>INNER JOIN</code> — put partner filters in <code>ON</code>, and use <code>COUNT(right.pk)</code> (never <code>COUNT(*)</code>).</li>
            <li><strong>ONLY vs ALL OF Inclusion:</strong> &quot;ONLY emps &lt; 1000&quot; (<code>dept ⊆ low</code>) vs &quot;ALL OF the emps &lt; 1000&quot; (<code>low ⊆ dept</code> — inverse!) vs &quot;NO emp &lt; 1000&quot; (includes empty dept!).</li>
            <li><strong>WHERE vs HAVING:</strong> For &quot;&ge; 5 emps and no SAL &lt; 900&quot;, NEVER write <code>WHERE SAL &gt;= 900</code> — use <code>HAVING COUNT(*) &gt;= 5 AND MIN(SAL) &gt;= 900</code>!</li>
            <li><strong>Two-Stage DELETE:</strong> Correlated <code>DELETE</code> marks all matching rows on the initial state first, then deletes them all together (deletes BOTH Bud &amp; Bud Lite).</li>
            <li><strong>DELETE Breaks AVG &le; 5000:</strong> Removing a low salary raises the average! Guard <code>INSERT</code>, <code>UPDATE</code> (both <code>OLD.DID</code> &amp; <code>NEW.DID</code>), AND <code>DELETE</code>.</li>
            <li><strong>Two SMITHs in company.sql:</strong> Always <code>GROUP BY e.EID, e.ENAME</code> (never <code>ENAME</code> alone!) and use <code>COUNT(DISTINCT MLOC)</code> for BLAKE&apos;s 2 Chicago missions.</li>
            <li><strong>DDL Implicit Commit &amp; JDBC:</strong> <code>CREATE TABLE</code> commits the current tx! In JDBC, NEVER pass <code>COMMIT</code>/<code>ROLLBACK</code> to <code>executeUpdate()</code>.</li>
            <li><strong>Oracle FK-Chain Trigger Ban:</strong> A trigger on <code>R</code> cannot modify <code>R</code> OR any table linked to <code>R</code> by an FK chain; and <code>:NEW</code> uses a colon in body, NOT in <code>WHEN</code>!</li>
          </ol>
        </section>
      </div>
    );
  }

  if (subject.id === 'data-science') {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Data Science & AI — Exam Survival Cheat Sheet</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              One-page reference across all 7 chapters + labs (AI Strategy, CRISP-DM, Supervised/DALEX, MLP/CNN/Transformers, K-Means/PCA, MLOps & AI Act).
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Cheat Sheet
          </button>
        </div>

        {/* End-to-End CRISP-DM & MLOps Map */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <Brain className="w-5 h-5" /> End-to-End Data Science & MLOps Lifecycle (Ch 1 → 7)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            {[
              {
                step: '1. Strategy (Ch 1–2)',
                tech: 'ROI · GenAI vs ML · RAG',
                desc: '$1.5T global, 5% EU vs 89% US, €2.5B France 2030. Choose ML (tabular/audit) vs GenAI (NLP) vs Hybrid Agent; Build vs Buy.',
                color: 'border-violet-500/40 bg-violet-500/5',
              },
              {
                step: '2. Prep & EDA (Ch 3)',
                tech: 'CRISP-DM · IQR · SMOTE',
                desc: '1. Business Understanding first! Median (robust), Scatter (2 num), One-Hot / Label / Target Encoding (fit on TRAIN only!).',
                color: 'border-cyan-500/40 bg-cyan-500/5',
              },
              {
                step: '3. ML & DL (Ch 4–6)',
                tech: 'XGBoost · DALEX · MLP · LLM',
                desc: 'Bagging (RF) vs Boosting (XGBoost). DALEX Global/Local. ReLU, Backprop, Adam, Dropout. CNN (images), LSTM (3 gates), Transformers (BERT/GPT).',
                color: 'border-emerald-500/40 bg-emerald-500/5',
              },
              {
                step: '4. Unsup, MLOps & Law (Ch 7)',
                tech: 'K-Means · PCA · Drift · AI Act',
                desc: 'PCA (~90% var), MLflow/DVC, Data vs Concept Drift. GDPR + EU AI Act (High Risk: credit/HR/health) + Demographic Parity vs Equal Opportunity.',
                color: 'border-rose-500/40 bg-rose-500/5',
              },
            ].map((box) => (
              <div key={box.step} className={`p-3.5 rounded-xl border ${box.color} space-y-1.5`}>
                <div className="font-mono text-[10px] uppercase font-bold opacity-75">{box.step}</div>
                <div className="font-bold text-sm">{box.tech}</div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{box.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Formulas & Model Selector */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Cpu className="w-4 h-4 text-violet-500" /> Model & Architecture Selector
            </h3>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="p-2">Data / Task</th>
                  <th className="p-2">Best Model</th>
                  <th className="p-2">Why</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr><td className="p-2 font-bold">Tabular Scoring</td><td className="p-2">XGBoost / RF</td><td className="p-2">Highest AUC (Lab 5b: 0.9959), fast CPU, XAI</td></tr>
                <tr><td className="p-2 font-bold">Images / Vision</td><td className="p-2">CNN + Transfer</td><td className="p-2">Convolution + Pooling; freeze early layers (ResNet/MobileNet)</td></tr>
                <tr><td className="p-2 font-bold">Sequences / Time</td><td className="p-2">LSTM / GRU</td><td className="p-2">Forget/Input/Output gates beat vanishing gradient</td></tr>
                <tr><td className="p-2 font-bold">NLP / Generation</td><td className="p-2">Transformers</td><td className="p-2">Parallel Self-Attention (BERT encoder / GPT decoder)</td></tr>
                <tr><td className="p-2 font-bold">Unlabeled Segments</td><td className="p-2">PCA + K-Means</td><td className="p-2">Reduce to ~90% variance, then cluster centroids</td></tr>
              </tbody>
            </table>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-500" /> Must-Know Formulas & DALEX Cheat Box
            </h3>
            <div className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono space-y-1.5">
              <div className="text-violet-400 font-bold"># Metrics & MLP Params</div>
              <div>Precision = TP / (TP + FP) | Recall = TP / (TP + FN)</div>
              <div>F1 = 2 * (P * R) / (P + R) | AUC: 0.5=rand, &gt;0.9=exc</div>
              <div>Dense params = (in * out) + out (biases!)</div>
              <div>MLP(2-&gt;16-&gt;16-&gt;1) = 48 + 272 + 17 = 337 params</div>
              <div className="text-emerald-400 font-bold pt-1"># DALEX Explainability (Global vs Local)</div>
              <div>Global: model_parts() [Perm], model_profile() [PDP]</div>
              <div>Local : predict_parts(break_down), predict_profile()</div>
            </div>
          </div>
        </section>

        {/* Top 10 Data Science Exam Traps */}
        <section className="bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <AlertOctagon className="w-5 h-5" /> Top 10 Data Science Exam Traps
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs md:text-sm text-rose-950 dark:text-rose-200 list-decimal list-inside">
            <li><strong>CRISP-DM Step 1:</strong> ALWAYS Business Understanding (never Data Preparation).</li>
            <li><strong>Target Encoding:</strong> Fit on TRAIN set ONLY — fitting on full data causes Data Leakage!</li>
            <li><strong>High Recall + Low Precision:</strong> Few False Negatives, MANY False Positives.</li>
            <li><strong>DALEX Blind Spot:</strong> XAI shows what the model learned, NOT reality (linear model misses U-shapes).</li>
            <li><strong>MLP Parameter Count:</strong> Never forget the +bias per neuron (`337`, not `304`)!</li>
            <li><strong>Hidden Activation:</strong> ReLU dominates hidden layers (avoids vanishing gradient); Softmax for multi-class output.</li>
            <li><strong>BERT vs GPT:</strong> BERT = Encoder-only; GPT = Decoder-only (parallel Self-Attention).</li>
            <li><strong>Data vs Concept Drift:</strong> Data drift = input $X$ shifts; Concept drift = $X \to y$ relationship shifts.</li>
            <li><strong>EU AI Act:</strong> Credit scoring & HR are **High Risk** (Social scoring is **Unacceptable**).</li>
            <li><strong>Fairness:</strong> Demographic Parity = equal positive rate; Equal Opportunity = equal TPR (Recall).</li>
          </ol>
        </section>
      </div>
    );
  }

  if (subject.id === 'business-intelligence') {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Business Intelligence — Exam Survival Cheat Sheet</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              One-page high-density reference covering all 5 chapters + 7 labs (Inmon/Kimball, Schemas, SCD 0–4, OLAP Cube Ops, Talend, Power BI & KPIs).
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Cheat Sheet
          </button>
        </div>

        {/* BI Pipeline Map */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Layers className="w-5 h-5" /> End-to-End Business Intelligence Architecture
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            {[
              {
                step: '1. Sources (OLTP)',
                tech: 'ERP · CRM · POS · IoT · Files',
                desc: 'Normalized daily transactional databases, flat files, APIs & streams. Cannot run heavy BI directly.',
                color: 'border-blue-500/40 bg-blue-500/5',
              },
              {
                step: '2. Staging & ETL (Ch4 / Labs 5–6)',
                tech: 'Extract · Clean · Transform · Load',
                desc: 'Temporary vs Persistent staging. Fix missing, noisy, conflicting & duplicate data (Talend tMap + InnerJoinReject). Assign surrogate keys.',
                color: 'border-amber-500/40 bg-amber-500/5',
              },
              {
                step: '3. Storage (Ch2–3)',
                tech: 'ODS · Data Warehouse · Data Marts',
                desc: 'ODS = near real-time current. DW = Subject-Oriented, Integrated, Non-Volatile, Historical. Star / Snowflake / Galaxy + SCD 0–4.',
                color: 'border-violet-500/40 bg-violet-500/5',
              },
              {
                step: '4. OLAP & BI Presentation (Ch4–5)',
                tech: 'Cubes · Power BI · Tableau · Qlik',
                desc: 'OLAP ops (Pivot, Roll-up/Drill-down, Slice/Dice). Dashboards (Analytical, Operational, Strategic, Tactical) + Leading/Lagging KPIs.',
                color: 'border-rose-500/40 bg-rose-500/5',
              },
            ].map((box) => (
              <div key={box.step} className={`p-3.5 rounded-xl border ${box.color} space-y-1.5`}>
                <div className="font-mono text-[10px] uppercase font-bold opacity-75">{box.step}</div>
                <div className="font-bold text-sm">{box.tech}</div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{box.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Master Comparison Matrices */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-violet-500" /> Slowly Changing Dimensions (SCD 0–4)
            </h3>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="p-2">Type</th>
                  <th className="p-2">Mechanism</th>
                  <th className="p-2">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr><td className="p-2 font-bold">Type 0</td><td className="p-2">Fixed immutable attribute</td><td className="p-2">Original only</td></tr>
                <tr><td className="p-2 font-bold">Type 1</td><td className="p-2">Overwrite old value in place</td><td className="p-2">None</td></tr>
                <tr><td className="p-2 font-bold">Type 2</td><td className="p-2">New row + surrogate key + dates/is_current</td><td className="p-2">Full history</td></tr>
                <tr><td className="p-2 font-bold">Type 3</td><td className="p-2">Add `previous_*` column in same row</td><td className="p-2">Current + 1 prior</td></tr>
                <tr><td className="p-2 font-bold">Type 4</td><td className="p-2">Current table + separate history table</td><td className="p-2">Full audit trail</td></tr>
              </tbody>
            </table>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-500" /> OLAP Cube Operations Cheat Table
            </h3>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="p-2">Family</th>
                  <th className="p-2">Operation</th>
                  <th className="p-2">Effect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr><td className="p-2 font-bold">Restructuring</td><td className="p-2">Rotate/Pivot, Switch, Split, Nest, Push</td><td className="p-2">Rotate axes, swap order, 3D→2D tables, nest 2D, values in cells</td></tr>
                <tr><td className="p-2 font-bold">Granularity</td><td className="p-2">Roll-up / Drill-down</td><td className="p-2">Aggregate UP (Day→Month) / Expand DOWN (Region→City)</td></tr>
                <tr><td className="p-2 font-bold">Set-Based</td><td className="p-2">Slice / Dice / Drill-across</td><td className="p-2">Fix 1 dim = 2D slice / Filter multi-dim = subcube / Join cubes</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Formulas, Talend & Power BI */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Terminal className="w-5 h-5" /> Formulas, SQL, Talend & Power BI Survival Box
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-slate-950 text-slate-200 space-y-1.5">
              <div className="text-emerald-400 font-bold"># ROI & BI Tools (Ch1)</div>
              <div>ROI = ((Total Gains - Cost) / Cost) * 100</div>
              <div>FreshMart: (500k - 400k) / 400k = 25%</div>
              <div>Qlik Sense = Associative model | Looker = LookML</div>
              <div>Inmon = Top-Down (3NF EDW) | Kimball = Bottom-Up (Star)</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 text-slate-200 space-y-1.5">
              <div className="text-amber-400 font-bold"># Talend & Power BI DAX (Labs 5–7)</div>
              <div>Talend: tFileInputDelimited -&gt; tMap (InnerJoinReject=true)</div>
              <div>Power BI: Get Data -&gt; Transform Data (Power Query) first!</div>
              <div>DAX: Revenue = SUM(Feuil1[Ventes])</div>
              <div>DAX: Total Margin = SUM(Feuil1[Profit])</div>
            </div>
          </div>
        </section>

        {/* Top 10 BI Exam Traps */}
        <section className="bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <AlertOctagon className="w-5 h-5" /> Top 10 Business Intelligence Exam Traps
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs md:text-sm text-rose-950 dark:text-rose-200 list-decimal list-inside">
            <li><strong>ROI Formula:</strong> Subtract Cost from Gains first! `(500k−400k)/400k = 25%`, NOT `125%`.</li>
            <li><strong>Inmon vs Kimball:</strong> Inmon = Top-Down (EDW first); Kimball = Bottom-Up (Marts first).</li>
            <li><strong>ODS vs DW:</strong> ODS = current near real-time operations; DW = long-term history.</li>
            <li><strong>Surrogate Keys:</strong> Fact tables MUST join on `sk_*`, never `nk_*`, for SCD Type 2.</li>
            <li><strong>SCD Type 2 vs Type 3:</strong> Type 2 adds a NEW ROW (full history); Type 3 adds a NEW COLUMN (1 prior).</li>
            <li><strong>Structural vs Representation Conflict:</strong> `age` vs `birthdate` = Structural; date format = Representation.</li>
            <li><strong>Slice vs Dice:</strong> Slice fixes 1 dimension (= 2D slice); Dice filters ≥2 dimensions (= subcube).</li>
            <li><strong>Roll-up vs Drill-down:</strong> Roll-up = summarize UP; Drill-down = detail DOWN.</li>
            <li><strong>Leading vs Lagging KPIs:</strong> Leads = Leading (predictive); Revenue/Retention = Lagging (past).</li>
            <li><strong>Area & Funnel Charts:</strong> Area chart must start at Y=0; Funnel works ONLY for sequential stages.</li>
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Big Data Framework — Exam Survival Cheat Sheet</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            One-page high-density reference combining the full ECE Big Data stack, every key comparison, and must-know commands.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Print Cheat Sheet
        </button>
      </div>

      {/* End-to-End Platform Architecture Map */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Layers className="w-5 h-5" /> Full Cloud-Native Lakehouse Stack (Modules 1 → 11)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          {[
            {
              step: '1. Orchestration (M2)',
              tech: 'Docker & Kubernetes',
              desc: 'Pods, Deployments, Services, ConfigMaps, Secrets, Jobs/CronJobs. Declarative YAML (`kubectl apply`).',
              color: 'border-cyan-500/40 bg-cyan-500/5',
            },
            {
              step: '2. Storage (M3)',
              tech: 'Ceph / Rook + S3',
              desc: 'Disaggregated storage: Block (RBD/RWO), File (CephFS/RWX), Object (RGW/S3 via OBC). Erasure Coding (K+M).',
              color: 'border-teal-500/40 bg-teal-500/5',
            },
            {
              step: '3. Lakehouse & Catalog (M4, M8, M9)',
              tech: 'Parquet + Iceberg + Polaris',
              desc: 'Columnar Parquet + Iceberg ACID snapshots/hidden partitioning + Polaris REST Catalog (2-level RBAC + STS credential vending).',
              color: 'border-sky-500/40 bg-sky-500/5',
            },
            {
              step: '4. Compute & ELT (M4–M7, M10)',
              tech: 'DuckDB · dbt · Spark · Trino',
              desc: 'DuckDB (in-process OLAP), dbt (SQL ELT DAG), Spark (heavy ETL/ML/Catalyst), Trino (interactive federated MPP SQL).',
              color: 'border-indigo-500/40 bg-indigo-500/5',
            },
            {
              step: '5. Visual Pipelines (M11)',
              tech: 'Apache Hop',
              desc: 'Metadata-driven visual Pipelines (`.hpl`, parallel transforms) & Workflows (`.hwf`, sequential actions) run via `hop-run`.',
              color: 'border-emerald-500/40 bg-emerald-500/5',
            },
          ].map((box) => (
            <div key={box.step} className={`p-3.5 rounded-xl border ${box.color} space-y-1.5`}>
              <div className="font-mono text-[10px] uppercase font-bold opacity-75">{box.step}</div>
              <div className="font-bold text-sm">{box.tech}</div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{box.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Master Comparison Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-500" /> Compute Engine Selector (Which Tool When?)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="p-2">Engine</th>
                  <th className="p-2">Architecture</th>
                  <th className="p-2">Best Exam Use Case</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr>
                  <td className="p-2 font-bold">DuckDB</td>
                  <td className="p-2">In-process, vectorized, single node</td>
                  <td className="p-2">Local/S3 exploration &lt; few 100 GB, single-node dbt</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">Apache Spark</td>
                  <td className="p-2">Distributed JVM, lineage, disk-spillable shuffles</td>
                  <td className="p-2">Petabyte batch ETL, Python/Scala, MLlib, streaming</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">Trino</td>
                  <td className="p-2">MPP ANSI SQL, pipelined in-memory, connectors</td>
                  <td className="p-2">Interactive BI dashboards, ad-hoc SQL, cross-source federation</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">dbt</td>
                  <td className="p-2">SQL/Jinja compiler (no own compute)</td>
                  <td className="p-2">Modular Silver/Gold ELT, DAG lineage, automated tests</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">Apache Hop</td>
                  <td className="p-2">Visual metadata-driven pipelines & workflows</td>
                  <td className="p-2">No-code/low-code ETL, visual quarantine, K8s Job runs</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" /> File & Table Formats Cheat Table
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="p-2">Format</th>
                  <th className="p-2">Orientation</th>
                  <th className="p-2">Key Exam Fact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr>
                  <td className="p-2 font-bold">Parquet</td>
                  <td className="p-2">Columnar (disk)</td>
                  <td className="p-2">Row groups → Column chunks → Pages + Footer stats (HTTP range reads)</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">Apache Arrow</td>
                  <td className="p-2">Columnar (memory)</td>
                  <td className="p-2">Zero-copy inter-process exchange (DuckDB, Polars, Pandas UDF)</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">Apache Avro</td>
                  <td className="p-2">Row-oriented (binary)</td>
                  <td className="p-2">Streaming & Iceberg manifest/manifest-list files</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold">Apache Iceberg</td>
                  <td className="p-2">Open Table Format</td>
                  <td className="p-2">Metadata JSON → Snapshot → Manifest List → Manifest → Parquet</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Essential Commands & SQL Reference */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Terminal className="w-5 h-5" /> Must-Know Commands & Syntax
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-slate-950 text-slate-200 space-y-1.5">
            <div className="text-cyan-400 font-bold"># Kubernetes (M2)</div>
            <div>kubectl apply -f k8s/                # Declarative deploy</div>
            <div>kubectl get pods,svc,pvc -n ns       # Inspect resources</div>
            <div>kubectl logs -l job-name=my-job      # Batch job logs</div>
            <div>kubectl scale deploy nginx --replicas=3</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 text-slate-200 space-y-1.5">
            <div className="text-amber-400 font-bold"># DuckDB & dbt (M4, M5)</div>
            <div>COPY tbl TO 's3://b/p' (FORMAT parquet, PARTITION_BY (col));</div>
            <div>QUALIFY row_number() OVER (PARTITION BY id ORDER BY ts DESC) = 1;</div>
            <div>dbt build --select +fct_orders       # Parents + tests in DAG</div>
            <div>dbt docs generate                    # Lineage site</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 text-slate-200 space-y-1.5">
            <div className="text-rose-400 font-bold"># PySpark & Iceberg (M6–M8)</div>
            <div>rdd.reduceByKey(add)                 # Pre-aggregates before shuffle</div>
            <div>df.join(F.broadcast(small), 'id')    # Avoid shuffling big table</div>
            <div>df.coalesce(4)                       # Shrink partitions, NO shuffle</div>
            <div>SELECT * FROM tbl VERSION AS OF &lt;id&gt; # Spark Iceberg time travel</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 text-slate-200 space-y-1.5">
            <div className="text-violet-400 font-bold"># Polaris, Trino & Hop (M9–M11)</div>
            <div>Principal → Principal Role → Catalog Role → Privileges</div>
            <div>SELECT * FROM lakehouse.silver."orders$snapshots";  # Trino</div>
            <div>SELECT * FROM lakehouse.silver.orders FOR VERSION AS OF &lt;id&gt;;</div>
            <div>hop-run -j proj -e prod -f workflow.hwf             # Hop CLI</div>
          </div>
        </div>
      </section>

      {/* Top 10 Exam Traps */}
      <section className="bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-bold flex items-center gap-2 text-rose-700 dark:text-rose-400">
          <AlertOctagon className="w-5 h-5" /> Top 10 Exam Traps to Watch Out For
        </h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs md:text-sm text-rose-950 dark:text-rose-200 list-decimal list-inside">
          <li><strong>CAP Theorem:</strong> Max 2 of 3 properties (in distributed networks, choose CP or AP).</li>
          <li><strong>K8s Secrets:</strong> Base64 is encoding, NOT encryption — never commit Secrets to Git.</li>
          <li><strong>S3 Namespaces:</strong> Flat key-value store; `/` is not a real folder, no atomic rename.</li>
          <li><strong>Erasure Coding:</strong> Overhead = M/K; tolerates M failures; avoid M=1 in production.</li>
          <li><strong>Incremental Extraction:</strong> Watermark (`updated_at`) misses hard deletes → use CDC!</li>
          <li><strong>Spark `.collect()`:</strong> Pulls all data to the single Driver → OOM crash.</li>
          <li><strong>Spark `inferSchema=True`:</strong> Extra full scan + silent type drift; use explicit `StructType`.</li>
          <li><strong>Iceberg `DELETE` & GDPR:</strong> Rows stay in older snapshots until `expire_snapshots` runs!</li>
          <li><strong>Trino vs Spark Iceberg SQL:</strong> Trino uses `"orders$snapshots"` & `FOR VERSION AS OF`.</li>
          <li><strong>Apache Hop `Group By` / `Merge Join`:</strong> Always require `Sort Rows` immediately before!</li>
        </ol>
      </section>
    </div>
  );
};

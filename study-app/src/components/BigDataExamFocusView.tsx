import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Eye,
  EyeOff,
  GitBranch,
  Printer,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  CODE_SNIPPET_DRILLS,
  CONCEPT_FLOWS,
  EXAM_SCOPE_SUMMARY,
  LAB_PIPELINE_ITEMS,
  type CodeSnippetDrill,
  type ConceptFlowItem,
  type LabPipelineItem,
} from '../data/bigdataExamFocus';
import { MathText } from './MathText';

interface BigDataExamFocusViewProps {
  onStartMCQ: () => void;
  onAskAI: (prompt: string) => void;
}

type FocusSection = 'concepts' | 'labs' | 'snippets';
type CategoryFilter = 'all' | ConceptFlowItem['category'];
type ToolFilter = 'all' | CodeSnippetDrill['tool'];

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Concepts' },
  { id: 'foundations', label: 'Foundations' },
  { id: 'storage', label: 'Storage & Formats' },
  { id: 'medallion-dbt', label: 'Medallion & dbt' },
  { id: 'spark-iceberg', label: 'Spark & Iceberg' },
  { id: 'polaris-trino', label: 'Polaris & Trino' },
  { id: 'hop', label: 'Apache Hop' },
];

const TOOL_TABS: { id: ToolFilter; label: string }[] = [
  { id: 'all', label: 'All 6 Tools' },
  { id: 'aws-s3', label: 'aws s3' },
  { id: 'dbt', label: 'dbt' },
  { id: 'pyspark', label: 'Spark / PySpark' },
  { id: 'iceberg', label: 'Iceberg SQL' },
  { id: 'sql', label: 'Trino SQL' },
  { id: 'hop', label: 'Apache Hop' },
];

const LAB_ACCENT_STYLES: Record<LabPipelineItem['surface'], { bar: string; badge: string }> = {
  coral: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  forest: {
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  navy: {
    bar: 'bg-indigo-500',
    badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  },
  cream: {
    bar: 'bg-violet-500',
    badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
  },
  mint: {
    bar: 'bg-cyan-500',
    badge: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
  },
  peach: {
    bar: 'bg-rose-500',
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
};

export const BigDataExamFocusView: React.FC<BigDataExamFocusViewProps> = ({
  onStartMCQ,
  onAskAI,
}) => {
  const [section, setSection] = useState<FocusSection>('concepts');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [recallBlur, setRecallBlur] = useState(false);
  const [revealedCards, setRevealedCards] = useState<Record<string, boolean>>({});

  const [toolFilter, setToolFilter] = useState<ToolFilter>('all');
  const [revealAllSnippets, setRevealAllSnippets] = useState(false);
  const [revealedSnippets, setRevealedSnippets] = useState<Record<string, boolean>>({});

  const filteredConcepts = useMemo(
    () =>
      categoryFilter === 'all'
        ? CONCEPT_FLOWS
        : CONCEPT_FLOWS.filter((c) => c.category === categoryFilter),
    [categoryFilter]
  );

  const filteredSnippets = useMemo(
    () =>
      toolFilter === 'all'
        ? CODE_SNIPPET_DRILLS
        : CODE_SNIPPET_DRILLS.filter((s) => s.tool === toolFilter),
    [toolFilter]
  );

  return (
    <div className="space-y-6 pb-8">
      {/* ==================== 1. EXAM BRIEFING HERO ==================== */}
      <section className="relative overflow-hidden rounded-sm bg-slate-900 text-slate-100 p-5 sm:p-7 border border-slate-700/80 dark:border-slate-800 space-y-5">
        <div className="h-1 w-full bg-amber-500 absolute top-0 left-0 right-0" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-mono uppercase tracking-wider font-semibold">
              <Compass className="w-3.5 h-3.5" />
              <span>Big Data Frameworks · Professor Exam Indications</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Focus for Exam — Visual Concept Flows &amp; Lab Map
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Built directly from your professor’s announcements: master{' '}
              <strong className="text-white">WHY</strong> each concept exists, what happens as a{' '}
              <strong className="text-white">consequence</strong>, how all{' '}
              <strong className="text-white">6 Git-commit labs</strong> transform Users &amp; Orders across Bronze → Silver → Gold, and how to decode exam code snippets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={onStartMCQ}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
            >
              <Target className="w-4 h-4" /> Practice MCQs
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print / PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {EXAM_SCOPE_SUMMARY.format.map((item, idx) => (
            <div
              key={idx}
              className="px-3.5 py-2.5 rounded-xs bg-slate-800/80 border border-slate-700 text-xs text-slate-200 leading-snug"
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* ==================== 2. IN-SCOPE vs OUT-OF-SCOPE RADAR ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* IN SCOPE */}
        <div className="rounded-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-3 bg-emerald-500/12 border-b border-emerald-500/25 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              What IS on the Exam (Focus 100% Here)
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              6 Tools
            </span>
          </div>
          <div className="p-4 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            <ul className="space-y-2 leading-relaxed">
              <li className="flex gap-2">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                <span>
                  Lecture READMEs &amp; repeated core concepts applied to{' '}
                  <strong>concrete scenarios</strong> (understand WHY, not rote definitions).
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                <span>
                  <strong>Module 02:</strong> Cloud-native, microservices, why/when we use containers (NO Kubernetes).
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                <span>
                  <strong>Module 03:</strong> Block vs. File vs. Object storage workloads, object storage properties/limits for analytics, Replication vs. Erasure Coding.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                <span>
                  <strong>6 Git-Commit Labs</strong> (`uv/S3`, `dbt`, `PySpark Silver`, `Polaris`, `Trino Gold &amp; Star Schema`, `Hop`): answer{' '}
                  <em>Input → Tool Role → Output</em>.
                </span>
              </li>
            </ul>
            <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Code-reading snippets:
              </span>
              {EXAM_SCOPE_SUMMARY.inScopeTools.map((tool) => (
                <span
                  key={tool}
                  className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* OUT OF SCOPE */}
        <div className="rounded-sm bg-white dark:bg-slate-900 border border-rose-500/30 dark:border-rose-900/60 overflow-hidden">
          <div className="px-4 py-3 bg-rose-500/12 border-b border-rose-500/25 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
              <Ban className="w-4 h-4" />
              Explicitly OUT of Scope (Skip to Save Time!)
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs bg-rose-500/15 text-rose-700 dark:text-rose-300">
              Do NOT memorize
            </span>
          </div>
          <div className="p-4 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {EXAM_SCOPE_SUMMARY.outOfScope.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2.5 rounded-xs bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/40"
              >
                <span className="text-rose-600 dark:text-rose-400 font-bold shrink-0">✕</span>
                <span className="leading-snug">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 3. SECTION SWITCHER ==================== */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-2 grid grid-cols-1 sm:grid-cols-3 gap-2 no-print">
        {[
          {
            id: 'concepts' as FocusSection,
            icon: Compass,
            title: '1. Concept → Goal → Result',
            sub: `${CONCEPT_FLOWS.length} visual mental models`,
          },
          {
            id: 'labs' as FocusSection,
            icon: GitBranch,
            title: '2. The 6 Priority Labs',
            sub: 'Input → Tool → Output map',
          },
          {
            id: 'snippets' as FocusSection,
            icon: Code2,
            title: '3. Code Snippet Decoder',
            sub: 'What / When / Returns (6 tools)',
          },
        ].map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`text-left px-4 py-3 rounded-xs transition cursor-pointer flex items-center gap-3 border ${
                active
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-500'
                  : 'bg-slate-100 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold truncate">{tab.title}</div>
                <div className={`text-[11px] truncate ${active ? 'opacity-85' : 'text-slate-500 dark:text-slate-400'}`}>
                  {tab.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ==================== SECTION 1: CONCEPT -> GOAL -> CONSEQUENCE ==================== */}
      {section === 'concepts' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`px-3 py-1.5 rounded-xs text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setRecallBlur((v) => !v);
                setRevealedCards({});
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xs text-xs font-bold border transition cursor-pointer ${
                recallBlur
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              {recallBlur ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {recallBlur ? 'Active Recall ON (Tap cards to reveal)' : 'Test Yourself (Hide Results)'}
            </button>
          </div>

          <div className="space-y-4">
            {filteredConcepts.map((item) => {
              const isHidden = recallBlur && !revealedCards[item.id];
              return (
                <article
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm overflow-hidden"
                >
                  {/* 3-Step Visual Chain: CONCEPT --> GOAL / WHY --> CONSEQUENCE / RESULT */}
                  <div className="p-4 grid grid-cols-1 lg:grid-cols-[1fr_auto_1.15fr_auto_1.2fr] gap-2.5 items-stretch">
                    {/* Box 1: CONCEPT */}
                    <div className="rounded-xs bg-slate-900 dark:bg-slate-950 text-white p-4 flex flex-col justify-between gap-2.5 border border-slate-700/80">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded-xs bg-indigo-500/25 text-indigo-200 border border-indigo-400/30">
                          1 · Concept
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">{item.moduleRef}</span>
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold leading-snug text-white">
                          {item.concept}
                        </h3>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          <MathText text={item.conceptSub} />
                        </p>
                      </div>
                    </div>

                    {/* Arrow 1 */}
                    <div className="flex items-center justify-center text-indigo-500">
                      <ArrowRight className="hidden lg:block w-5 h-5" />
                      <ArrowDown className="lg:hidden w-4 h-4" />
                    </div>

                    {/* Box 2: GOAL / WHY WE USE IT */}
                    <div className="rounded-xs bg-indigo-50/70 dark:bg-indigo-950/25 border border-indigo-200 dark:border-indigo-900/60 p-4 flex flex-col gap-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-indigo-700 dark:text-indigo-300">
                        2 · Goal / Why We Use It
                      </span>
                      <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        <MathText text={item.goalWhy} />
                      </p>
                    </div>

                    {/* Arrow 2 */}
                    <div className="flex items-center justify-center text-emerald-500">
                      <ArrowRight className="hidden lg:block w-5 h-5" />
                      <ArrowDown className="lg:hidden w-4 h-4" />
                    </div>

                    {/* Box 3: CONSEQUENCE / RESULT */}
                    <div
                      onClick={() => {
                        if (recallBlur) {
                          setRevealedCards((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                        }
                      }}
                      className={`rounded-xs bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/60 p-4 flex flex-col gap-1.5 ${
                        recallBlur ? 'cursor-pointer' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400">
                          3 · Consequence / Result
                        </span>
                        {recallBlur && (
                          <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400">
                            {isHidden ? 'Tap to reveal' : 'Revealed'}
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed transition ${
                          isHidden ? 'blur-sm select-none opacity-60' : ''
                        }`}
                      >
                        <MathText text={item.consequenceResult} />
                      </p>
                    </div>
                  </div>

                  {/* Footer: Exam Scenario + AI Drill */}
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 flex-1 min-w-0">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900 dark:text-white">Exam Scenario: </strong>
                        <MathText text={item.examScenario} />
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onAskAI(
                          `Give me 2 concrete multiple-choice exam scenarios testing "${item.concept}" (${item.moduleRef}) — focus on WHY we use it and the consequence/tradeoff, with detailed answers.`
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 cursor-pointer no-print"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Drill with AI
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== SECTION 2: THE 6 PRIORITY LABS MAP ==================== */}
      {section === 'labs' && (
        <div className="space-y-5">
          {/* End-to-End Medallion Visual Overview */}
          <div className="rounded-sm bg-slate-900 text-white p-5 sm:p-6 border border-slate-700/80 space-y-4">
            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider font-bold text-amber-400">
                Big Picture · Same Dataset Across Every Lab
              </div>
              <h2 className="text-xl font-bold">
                Users (50 rows) &amp; Orders (5,000 rows) → Medallion Pipeline
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                For every Git-commit lab on the exam, master these 3 answers:{' '}
                <strong className="text-white">Input</strong> →{' '}
                <strong className="text-white">What the Tool Does</strong> →{' '}
                <strong className="text-white">Output</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {[
                {
                  stage: 'BRONZE (Raw S3)',
                  tools: 'Lab 1: uv + aws s3',
                  desc: 'Immutable users.csv & orders.csv',
                  cls: 'bg-amber-500/15 border-amber-500/40 text-amber-200',
                },
                {
                  stage: 'SILVER (Cleaned)',
                  tools: 'Lab 2: dbt · Lab 3: PySpark · Lab 6: Hop',
                  desc: 'Typed, trimmed, parsed address, deduped (+ Quarantine)',
                  cls: 'bg-indigo-500/15 border-indigo-500/40 text-indigo-200',
                },
                {
                  stage: 'CATALOG (Governance)',
                  tools: 'Lab 4: Apache Polaris',
                  desc: 'REST Catalog + RBAC (dev vs analyst) without copying data',
                  cls: 'bg-violet-500/15 border-violet-500/40 text-violet-200',
                },
                {
                  stage: 'GOLD (Star Schema)',
                  tools: 'Lab 5: Trino SQL',
                  desc: 'fact_orders + dim_user / dim_product / dim_date',
                  cls: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200',
                },
              ].map((s) => (
                <div key={s.stage} className={`p-3.5 rounded-xs border space-y-1 ${s.cls}`}>
                  <div className="text-[10px] font-mono uppercase tracking-wider font-bold opacity-90">
                    {s.stage}
                  </div>
                  <div className="font-bold text-white text-xs">{s.tools}</div>
                  <div className="text-[11px] opacity-85 leading-snug">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Detailed Lab Cards */}
          <div className="space-y-4">
            {LAB_PIPELINE_ITEMS.map((lab) => {
              const style = LAB_ACCENT_STYLES[lab.surface];
              return (
                <article
                  key={lab.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm overflow-hidden"
                >
                  <div className={`h-1 w-full ${style.bar}`} />
                  <div className="px-4 sm:px-5 py-3.5 bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2 py-0.5 rounded-xs border font-mono text-xs font-bold ${style.badge}`}
                      >
                        LAB 0{lab.stepNumber}
                      </span>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold leading-tight">
                          {lab.labName}
                        </h3>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {lab.moduleRef} · {lab.medallionStage}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 grid grid-cols-1 lg:grid-cols-[1fr_auto_1.4fr_auto_1fr] gap-2.5 items-stretch">
                    {/* INPUT */}
                    <div className="p-3.5 rounded-xs bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
                        Input
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        <MathText text={lab.input} />
                      </p>
                    </div>

                    <div className="flex items-center justify-center text-indigo-500">
                      <ArrowRight className="hidden lg:block w-5 h-5" />
                      <ArrowDown className="lg:hidden w-4 h-4" />
                    </div>

                    {/* WHAT THE TOOL DOES */}
                    <div className="p-3.5 rounded-xs bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 space-y-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-indigo-700 dark:text-indigo-300">
                        What the Tool Does
                      </div>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                        {lab.whatToolDoes.map((pt, i) => (
                          <li key={i} className="flex gap-2 leading-relaxed">
                            <span className="text-indigo-500 font-bold">•</span>
                            <span>
                              <MathText text={pt} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-center text-emerald-500">
                      <ArrowRight className="hidden lg:block w-5 h-5" />
                      <ArrowDown className="lg:hidden w-4 h-4" />
                    </div>

                    {/* OUTPUT */}
                    <div className="p-3.5 rounded-xs bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/50 space-y-1.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400">
                        Output
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                        <MathText text={lab.output} />
                      </p>
                    </div>
                  </div>

                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">
                      When to choose it on the exam:{' '}
                    </strong>
                    <MathText text={lab.whenToChoose} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== SECTION 3: CODE SNIPPET DECODER ==================== */}
      {section === 'snippets' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap gap-1.5">
              {TOOL_TABS.map((t) => {
                const active = toolFilter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setToolFilter(t.id)}
                    className={`px-3 py-1.5 rounded-xs text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setRevealAllSnippets((v) => !v);
                setRevealedSnippets({});
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xs text-xs font-bold border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
            >
              {revealAllSnippets ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {revealAllSnippets ? 'Hide All Reasoning' : 'Reveal All Reasoning'}
            </button>
          </div>

          <div className="space-y-4">
            {filteredSnippets.map((snip) => {
              const open = revealAllSnippets || Boolean(revealedSnippets[snip.id]);
              return (
                <article
                  key={snip.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm overflow-hidden"
                >
                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded-xs bg-slate-900 dark:bg-indigo-600 text-white font-mono text-[11px] font-bold">
                        {snip.toolLabel}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold">{snip.title}</h3>
                    </div>
                    <span className="text-[11px] font-mono uppercase text-slate-500">
                      {snip.language}
                    </span>
                  </div>

                  <div className="p-4 space-y-3.5">
                    <pre className="p-4 rounded-xs bg-slate-950 text-slate-100 text-xs sm:text-[13px] font-mono overflow-x-auto leading-relaxed border border-slate-800">
                      <code>{snip.code}</code>
                    </pre>

                    <div className="flex flex-wrap items-center justify-between gap-2 no-print">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSnippets((prev) => ({ ...prev, [snip.id]: !open }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        {open ? (
                          <>
                            <ChevronUp className="w-4 h-4" /> Hide Exam Reasoning
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" /> Reveal Reasoning (What it does · When it runs · What it returns)
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onAskAI(
                            `Quiz me on reading this ${snip.toolLabel} snippet (do NOT ask me to write code — ask me what it does, when it runs, and what it returns):\n\n\`\`\`${snip.language}\n${snip.code}\n\`\`\``
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Quiz me on this snippet
                      </button>
                    </div>

                    {open && (
                      <div className="space-y-3 pt-2.5 border-t border-slate-200 dark:border-slate-800">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="p-3.5 rounded-xs bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 space-y-1">
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-indigo-700 dark:text-indigo-300">
                              What it does
                            </div>
                            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                              <MathText text={snip.whatItDoes} />
                            </p>
                          </div>

                          <div className="p-3.5 rounded-xs bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-1">
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400">
                              When it runs
                            </div>
                            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                              <MathText text={snip.whenItRuns} />
                            </p>
                          </div>

                          <div className="p-3.5 rounded-xs bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-1">
                            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-700 dark:text-amber-300">
                              What it returns
                            </div>
                            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                              <MathText text={snip.whatItReturns} />
                            </p>
                          </div>
                        </div>

                        <div className="p-3 rounded-xs bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-900 dark:text-rose-200 leading-relaxed flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <span>
                            <strong className="font-bold">Exam Trap: </strong>
                            <MathText text={snip.examTrap} />
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

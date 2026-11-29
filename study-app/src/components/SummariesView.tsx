import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Code2,
  Languages,
  Layers,
  Printer,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { SubjectBundle } from '../types';
import { MathText } from './MathText';

interface SummariesViewProps {
  subject: SubjectBundle;
  selectedChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  onOpenReader: (chapterId: string) => void;
  onStartFlashcards: (chapterId: string) => void;
  onStartMCQ: (chapterId: string) => void;
  onAskAI: (prompt: string, chapterId?: string) => void;
  frenchMode: boolean;
  onToggleFrench: () => void;
}

export const SummariesView: React.FC<SummariesViewProps> = ({
  subject,
  selectedChapterId,
  onSelectChapter,
  onOpenReader,
  onStartFlashcards,
  onStartMCQ,
  onAskAI,
  frenchMode,
  onToggleFrench,
}) => {
  const [showAllMode, setShowAllMode] = useState(false);

  const summaryList = frenchMode ? subject.summariesFr : subject.summariesEn;
  const activeSummary =
    summaryList.find((s) => s.chapterId === selectedChapterId) || summaryList[0];

  const summariesToRender = showAllMode ? summaryList : activeSummary ? [activeSummary] : [];

  return (
    <div className="space-y-6">
      {/* Header & Chapter Picker */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {frenchMode ? 'Résumés de cours' : 'Course Resumes'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {frenchMode
                ? `Fiches de révision synthétiques des ${subject.chapters.length} modules de ${subject.name} — concepts clés, tableaux comparatifs, syntaxe et pièges d'examen.`
                : `High-yield exam summaries distilled from all ${subject.chapters.length} ${subject.name} modules — key concepts, comparison tables, syntax & traps.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Explicit FR ON/OFF Toggle */}
            <button
              type="button"
              onClick={onToggleFrench}
              role="switch"
              aria-checked={frenchMode}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                frenchMode
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Languages className="w-4 h-4" />
              <span>Version FR : {frenchMode ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAllMode((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                showAllMode
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {showAllMode
                ? frenchMode
                  ? `Affichage des ${subject.chapters.length} modules`
                  : `Viewing All ${subject.chapters.length} Modules`
                : frenchMode
                  ? `Voir les ${subject.chapters.length} modules (Pack Révision)`
                  : `View All ${subject.chapters.length} (Revision Pack)`}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> {frenchMode ? 'Imprimer / PDF' : 'Print / PDF'}
            </button>
          </div>
        </div>

        {!showAllMode && activeSummary && (
          <div className="flex flex-wrap gap-2">
            {subject.chapters.map((ch) => {
              const active = ch.id === activeSummary.chapterId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="font-mono opacity-75">{String(ch.number).padStart(2, '0')}</span>
                  <span>{ch.shortTitle}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Rendered Summary Cards */}
      <div className="space-y-8">
        {summariesToRender.map((summary) => {
          const meta = subject.chapters.find((c) => c.id === summary.chapterId);
          return (
            <article
              key={`${summary.chapterId}-${frenchMode ? 'fr' : 'en'}`}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs"
            >
              {/* Banner */}
              <div className={`bg-gradient-to-r ${meta?.accent || 'from-indigo-500 to-violet-600'} p-6 text-white`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-block text-xs font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs mb-2">
                      {frenchMode
                        ? `Résumé Module ${String(summary.chapterNumber).padStart(2, '0')} · FR`
                        : `Module ${String(summary.chapterNumber).padStart(2, '0')} Resume`}
                    </span>
                    <h2 className="text-2xl font-extrabold tracking-tight">{summary.title}</h2>
                  </div>
                  <div className="flex flex-wrap gap-2 no-print">
                    <button
                      type="button"
                      onClick={() => onOpenReader(summary.chapterId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 backdrop-blur-xs transition cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> {frenchMode ? 'Lire le cours' : 'Read Full MD'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartFlashcards(summary.chapterId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 backdrop-blur-xs transition cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" /> Flashcards
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartMCQ(summary.chapterId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" /> {frenchMode ? 'QCM' : 'Quiz Me'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskAI(
                          frenchMode
                            ? `Donne-moi 3 questions ouvertes difficiles style examen (avec corrigé détaillé) pour le Module ${summary.chapterNumber} : ${summary.title}.`
                            : `Give me 3 tough exam-style open questions (with model answers) for Module ${summary.chapterNumber}: ${summary.title}.`,
                          summary.chapterId
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-950/35 hover:bg-slate-950/55 transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> AI Drill
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-sm md:text-base text-white/95 leading-relaxed max-w-4xl">
                  <MathText text={summary.tldr} />
                </p>
              </div>

              <div className="p-6 space-y-6">
                {/* Key Takeaways */}
                <section>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />{' '}
                    {frenchMode ? 'Points essentiels à retenir pour l\'examen' : 'Must-Know Exam Takeaways'}
                  </h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {summary.keyTakeaways.map((item, idx) => (
                      <li
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 text-sm leading-relaxed flex gap-2.5"
                      >
                        <span className="font-mono text-xs font-bold text-indigo-500 mt-0.5">
                          0{idx + 1}
                        </span>
                        <span><MathText text={item} /></span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Core Concepts */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {summary.coreConcepts.map((block, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40"
                    >
                      <h4 className="font-bold text-base mb-2.5 text-slate-900 dark:text-slate-100">
                        {block.heading}
                      </h4>
                      <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        {block.points.map((pt, pIdx) => (
                          <li key={pIdx} className="flex gap-2 leading-relaxed">
                            <span className="text-indigo-500 font-bold">•</span>
                            <span><MathText text={pt} /></span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </section>

                {/* Comparison Tables */}
                {summary.comparisons && summary.comparisons.length > 0 && (
                  <section className="space-y-4">
                    {summary.comparisons.map((table, idx) => (
                      <div key={idx}>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                          {table.title}
                        </h3>
                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-slate-100 dark:bg-slate-800/80 text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                              <tr>
                                {table.headers.map((h, hi) => (
                                  <th key={hi} className="px-4 py-2.5 font-semibold">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                              {table.rows.map((row, ri) => (
                                <tr key={ri} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                  {row.map((cell, ci) => (
                                    <td
                                      key={ci}
                                      className={`px-4 py-2.5 ${
                                        ci === 0 ? 'font-semibold text-slate-900 dark:text-slate-100' : 'text-slate-700 dark:text-slate-300'
                                      }`}
                                    >
                                      <MathText text={cell} />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </section>
                )}

                {/* Code Snippets */}
                {summary.snippets && summary.snippets.length > 0 && (
                  <section className="space-y-3">
                    {summary.snippets.map((snip, idx) => (
                      <div key={idx} className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                        <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <Code2 className="w-3.5 h-3.5 text-indigo-400" /> {snip.title}
                          </span>
                          <span className="font-mono uppercase text-[11px] text-slate-400">
                            {snip.language}
                          </span>
                        </div>
                        <pre className="p-4 text-xs md:text-sm font-mono text-slate-200 overflow-x-auto leading-relaxed">
                          <code>{snip.code}</code>
                        </pre>
                      </div>
                    ))}
                  </section>
                )}

                {/* Exam Traps */}
                <section className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 mb-2.5 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />{' '}
                    {frenchMode ? 'Pièges d\'examen fréquents' : 'Exam Pitfalls & Common Traps'}
                  </h3>
                  <ul className="space-y-2 text-sm text-rose-900 dark:text-rose-200">
                    {summary.examTraps.map((trap, idx) => (
                      <li key={idx} className="flex gap-2 leading-relaxed">
                        <span className="font-bold text-rose-500">!</span>
                        <span><MathText text={trap} /></span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

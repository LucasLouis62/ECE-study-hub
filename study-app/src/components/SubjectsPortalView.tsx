import React, { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Calendar,
  Cloud,
  Cpu,
  Database,
  Download,
  Flame,
  GraduationCap,
  Layers,
  Network,
  Plus,
  Shield,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { CourseFile, StudyProgressState, SubjectBundle } from '../types';

interface SubjectsPortalViewProps {
  subjects: SubjectBundle[];
  allFiles: CourseFile[];
  progress: StudyProgressState;
  frenchMode: boolean;
  onUpdateExamDate: (date: string) => void;
  onSelectSubject: (subjectId: string) => void;
  onOpenAddCourse: () => void;
  onDeleteCustomCourse: (subjectId: string) => void;
  onExportCustomCourse: (subjectId: string) => void;
}

const ICONS = {
  database: Database,
  barchart: BarChart3,
  cpu: Cpu,
  brain: Brain,
  shield: Shield,
  cloud: Cloud,
  network: Network,
};

export const SubjectsPortalView: React.FC<SubjectsPortalViewProps> = ({
  subjects,
  allFiles,
  progress,
  frenchMode,
  onUpdateExamDate,
  onSelectSubject,
  onOpenAddCourse,
  onDeleteCustomCourse,
  onExportCustomCourse,
}) => {
  const daysUntilExam = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(progress.examDate + 'T00:00:00');
    return Math.max(0, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  }, [progress.examDate]);

  const subjectCards = useMemo(() => {
    const readFiles = Array.isArray(progress.readFiles) ? progress.readFiles : [];
    const fcMap = progress.flashcards || {};
    const mcqMap = progress.mcqHistory || {};

    return subjects.map((subj, idx) => {
      const files = allFiles.filter((f) => f.subjectId === subj.id);
      const courseFiles = files.filter((f) => f.kind === 'course');
      const readCourseCount = courseFiles.filter((f) => readFiles.includes(f.id)).length;
      const cardsList = Array.isArray(subj.flashcards) ? subj.flashcards : [];
      const mcqsList = Array.isArray(subj.mcqs) ? subj.mcqs : [];

      const cardsMastered = cardsList.filter((c) => {
        const p = fcMap[c.id];
        return p && (p.rating === 'good' || p.rating === 'easy');
      }).length;

      const mcqAttempts = mcqsList.filter((m) => mcqMap[m.id]);
      const mcqRight = mcqAttempts.filter((m) => mcqMap[m.id]?.correct).length;
      const mcqPct = mcqAttempts.length ? Math.round((mcqRight / mcqAttempts.length) * 100) : null;

      const readiness = Math.round(
        (courseFiles.length ? (readCourseCount / courseFiles.length) * 30 : 0) +
          (cardsList.length ? (cardsMastered / cardsList.length) * 35 : 0) +
          (mcqsList.length ? (mcqRight / mcqsList.length) * 35 : 0)
      );

      return {
        subj,
        displayIndex: idx + 1,
        fileCount: files.length,
        readCourseCount,
        courseCount: courseFiles.length,
        cardsMastered,
        cardsTotal: cardsList.length,
        mcqDone: mcqAttempts.length,
        mcqTotal: mcqsList.length,
        mcqPct,
        readiness,
      };
    });
  }, [subjects, allFiles, progress]);

  const globalTotals = useMemo(() => {
    const totalCards = subjectCards.reduce((a, b) => a + b.cardsTotal, 0);
    const totalCardsMastered = subjectCards.reduce((a, b) => a + b.cardsMastered, 0);
    const totalMcqs = subjectCards.reduce((a, b) => a + b.mcqTotal, 0);
    const totalMcqsDone = subjectCards.reduce((a, b) => a + b.mcqDone, 0);
    const customCount = subjectCards.filter((c) => c.subj.isCustom).length;
    const avgReadiness = subjectCards.length
      ? Math.round(subjectCards.reduce((a, b) => a + b.readiness, 0) / subjectCards.length)
      : 0;
    return {
      totalCount: subjectCards.length,
      customCount,
      totalCards,
      totalCardsMastered,
      totalMcqs,
      totalMcqsDone,
      avgReadiness,
    };
  }, [subjectCards]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-2">
      {/* Main Portal Hero */}
      <section className="relative overflow-hidden rounded-sm bg-slate-900 dark:bg-slate-900 text-slate-100 p-7 md:p-8 border border-slate-700/80 dark:border-slate-800">
        <div className="h-1 w-full bg-indigo-500 absolute top-0 left-0 right-0" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-mono uppercase tracking-wider font-semibold">
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
              ECE ING4 · Exam Revision Portal · {globalTotals.totalCount}{' '}
              {frenchMode ? 'Matières' : 'Subjects'}
              {globalTotals.customCount > 0 && ` (+${globalTotals.customCount} Custom)`}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              {frenchMode ? 'Choisissez votre matière à réviser' : 'Choose your subject to study'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {frenchMode
                ? 'Vos matières d\'examen réunies au même endroit : cours Markdown + traduction FR, résumés synthétiques, flashcards à répétition espacée, QCM chronométrés, fiches mémo, AI Tutor (Gemini / ChatGPT / Claude) — et importez vos propres cours PDF/PPTX/DOCX dans IndexedDB.'
                : 'All exam subjects in one hub: compiled Markdown courses with FR/EN toggle, high-yield resumes, spaced-repetition flashcards, timed MCQ simulators, cheat sheets, multi-provider AI Tutor (Gemini / ChatGPT / Claude) — plus upload your own PDF/PPTX/DOCX courses stored locally in IndexedDB.'}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-mono text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <strong>{progress.studyStreakDays}d</strong> {frenchMode ? 'série' : 'streak'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <strong>
                  {globalTotals.totalCardsMastered}/{globalTotals.totalCards}
                </strong>{' '}
                flashcards
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-sky-400" />
                <strong>
                  {globalTotals.totalMcqsDone}/{globalTotals.totalMcqs}
                </strong>{' '}
                MCQs
              </span>
            </div>
          </div>

          {/* Countdown & Combined Readiness */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="p-4 rounded-xs bg-slate-800/80 border border-slate-700 text-center min-w-[148px]">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5" /> {frenchMode ? 'Examens dans' : 'Exams In'}
              </div>
              <div className="text-3xl font-bold font-mono text-white">{daysUntilExam}d</div>
              <input
                type="date"
                value={progress.examDate}
                onChange={(e) => e.target.value && onUpdateExamDate(e.target.value)}
                className="mt-2 w-full text-[11px] bg-slate-900 border border-slate-700 rounded-xs px-2 py-1 text-slate-200 focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div className="p-4 rounded-xs bg-slate-800/80 border border-slate-700 text-center min-w-[148px] flex flex-col justify-center">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1 mb-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" /> {frenchMode ? 'Préparation' : 'Avg Readiness'}
              </div>
              <div className="text-3xl font-bold font-mono text-emerald-400">
                {globalTotals.avgReadiness}%
              </div>
              <div className="mt-2 h-1.5 w-full rounded-none bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-500"
                  style={{ width: `${globalTotals.avgReadiness}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subjects Grid + Add Your Own Course */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              {frenchMode ? 'Vos matières (ECE ING4 + Cours Perso)' : 'Your Exam Subjects'}
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {globalTotals.totalCount} {frenchMode ? 'matières actives' : 'active subjects'}
              {globalTotals.customCount > 0
                ? ` · ${globalTotals.customCount} ${frenchMode ? 'stocké(s) dans IndexedDB' : 'stored in local IndexedDB'}`
                : ''}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenAddCourse}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xs bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {frenchMode ? 'Ajouter votre propre cours' : 'Add Your Own Course'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjectCards.map(
            ({
              subj,
              displayIndex,
              fileCount,
              courseCount,
              cardsMastered,
              cardsTotal,
              mcqDone,
              mcqTotal,
              mcqPct,
              readiness,
            }) => {
              const IconComp = ICONS[subj.icon] || BookOpen;
              return (
                <div
                  key={subj.id}
                  onClick={() => onSelectSubject(subj.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSubject(subj.id);
                    }
                  }}
                  className="text-left group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-500 dark:hover:border-slate-500 rounded-sm overflow-hidden transition flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    {/* Executive Top Accent Bar + Clean Matte Header */}
                    <div className={`h-1.5 w-full bg-gradient-to-r ${subj.accent}`} />
                    <div className="p-5 pb-4 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-950/50">
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-9 h-9 rounded-xs bg-slate-900 dark:bg-slate-800 text-white flex items-center justify-center border border-slate-700">
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          {subj.isCustom && (
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-xs bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                              CUSTOM
                            </span>
                          )}
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-xs bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/80 dark:border-slate-700">
                            {String(displayIndex).padStart(2, '0')} / {String(globalTotals.totalCount).padStart(2, '0')} · {readiness}%
                          </span>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold tracking-tight mt-3 text-slate-900 dark:text-white">
                        {subj.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {subj.description}
                      </p>
                    </div>

                    {/* Details */}
                    <div className="p-5 space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(subj.topics || []).map((t) => (
                          <span
                            key={t}
                            className="text-[11px] px-2 py-0.5 rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800/60">
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {courseCount} / {fileCount}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {frenchMode ? 'Cours / Fich.' : 'Courses/MD'}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800/60">
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {cardsMastered}/{cardsTotal}
                          </div>
                          <div className="text-[11px] text-slate-500">Flashcards</div>
                        </div>
                        <div className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800/60">
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {mcqPct !== null ? `${mcqPct}%` : `${mcqDone}/${mcqTotal}`}
                          </div>
                          <div className="text-[11px] text-slate-500">MCQs</div>
                        </div>
                      </div>

                      {/* Readiness bar */}
                      <div className="h-1.5 rounded-none bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${subj.accent} transition-all duration-500`}
                          style={{ width: `${Math.max(4, readiness)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-50/50 dark:group-hover:bg-indigo-950/20 transition">
                    <span className="inline-flex items-center gap-1.5">
                      {frenchMode ? 'Ouvrir cette matière' : 'Open Subject Workspace'}
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>

                    {subj.isCustom && (
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          title="Export as shareable .course-pack.json"
                          onClick={() => onExportCustomCourse(subj.id)}
                          className="p-1.5 rounded-xs text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete custom course from IndexedDB"
                          onClick={() => {
                            if (window.confirm(`Delete custom course "${subj.name}" from this browser?`)) {
                              onDeleteCustomCourse(subj.id);
                            }
                          }}
                          className="p-1.5 rounded-xs text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100/70 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            }
          )}

          {/* Add Your Own Course Card (6th Card on Grid) */}
          <button
            type="button"
            onClick={onOpenAddCourse}
            className="text-left group rounded-sm border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-slate-100/50 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-900 p-6 flex flex-col justify-between gap-5 transition cursor-pointer min-h-[290px]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xs bg-slate-900 dark:bg-indigo-600 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-xs bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                  <Sparkles className="w-3 h-3" /> No API Key · IndexedDB
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {frenchMode ? 'Ajouter votre propre cours' : 'Add Your Own Course'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {frenchMode
                    ? 'Copiez le prompt adapté à Claude, ChatGPT ou Gemini, déposez vos cours dans votre chatbot, puis importez le fichier JSON généré pour réviser (résumés, flashcards & QCM).'
                    : 'Copy a tailored prompt for Claude, ChatGPT, or Gemini, drop your course files into your own AI chatbot, and upload or paste the JSON output to start studying immediately.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {['Claude Prompt', 'ChatGPT Prompt', 'Gemini Prompt', 'Upload / Paste JSON', 'Export .json'].map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-xs bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <span>{frenchMode ? 'Copier un prompt & importer un cours' : 'Copy AI Prompt & Import JSON'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};

import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  FileText,
  Flame,
  Layers,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import type { ActiveTab, CourseFile, StudyProgressState, SubjectBundle } from '../types';

interface DashboardViewProps {
  subject: SubjectBundle;
  files: CourseFile[];
  progress: StudyProgressState;
  frenchMode: boolean;
  onUpdateExamDate: (date: string) => void;
  onNavigate: (tab: ActiveTab, chapterId?: string, fileId?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  subject,
  files,
  progress,
  frenchMode,
  onUpdateExamDate,
  onNavigate,
}) => {
  const daysUntilExam = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(progress.examDate + 'T00:00:00');
    const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }, [progress.examDate]);

  const metrics = useMemo(() => {
    const courseOnlyFiles = files.filter((f) => f.kind === 'course');
    const readCourseCount = courseOnlyFiles.filter((f) => progress.readFiles.includes(f.id)).length;
    const totalReadCount = files.filter((f) => progress.readFiles.includes(f.id)).length;

    const masteredCards = subject.flashcards.filter((c) => {
      const p = progress.flashcards[c.id];
      return p && (p.rating === 'good' || p.rating === 'easy');
    }).length;

    const dueCards = subject.flashcards.filter((c) => {
      const p = progress.flashcards[c.id];
      return !p || p.rating === 'again' || p.rating === 'hard';
    }).length;

    const mcqDone = subject.mcqs.filter((q) => progress.mcqHistory[q.id]);
    const mcqCorrect = mcqDone.filter((q) => progress.mcqHistory[q.id]?.correct).length;
    const mcqPct = mcqDone.length ? Math.round((mcqCorrect / mcqDone.length) * 100) : 0;

    const readWeight = courseOnlyFiles.length ? (readCourseCount / courseOnlyFiles.length) * 30 : 0;
    const cardWeight = subject.flashcards.length ? (masteredCards / subject.flashcards.length) * 35 : 0;
    const mcqWeight = subject.mcqs.length ? (mcqCorrect / subject.mcqs.length) * 35 : 0;
    const readiness = Math.round(readWeight + cardWeight + mcqWeight);

    return {
      readCourseCount,
      totalCourses: courseOnlyFiles.length,
      totalReadCount,
      totalFiles: files.length,
      masteredCards,
      dueCards,
      mcqAttempted: mcqDone.length,
      mcqCorrect,
      mcqPct,
      readiness,
    };
  }, [files, progress, subject]);

  const chapterStats = useMemo(() => {
    return subject.chapters.map((ch) => {
      const chFiles = files.filter((f) => f.chapterId === ch.id);
      const mainFile = chFiles.find((f) => f.kind === 'course') || chFiles[0];
      const readCount = chFiles.filter((f) => progress.readFiles.includes(f.id)).length;

      const chCards = subject.flashcards.filter((c) => c.chapterId === ch.id);
      const cardsMastered = chCards.filter((c) => {
        const p = progress.flashcards[c.id];
        return p && (p.rating === 'good' || p.rating === 'easy');
      }).length;
      const cardsHard = chCards.filter((c) => {
        const p = progress.flashcards[c.id];
        return p && (p.rating === 'again' || p.rating === 'hard');
      }).length;

      const chMcqs = subject.mcqs.filter((q) => q.chapterId === ch.id);
      const mcqDone = chMcqs.filter((q) => progress.mcqHistory[q.id]);
      const mcqRight = mcqDone.filter((q) => progress.mcqHistory[q.id]?.correct).length;
      const mcqAcc = mcqDone.length ? Math.round((mcqRight / mcqDone.length) * 100) : null;

      return {
        ...ch,
        mainFileId: mainFile?.id,
        readCount,
        totalFiles: chFiles.length,
        cardsMastered,
        cardsTotal: chCards.length,
        cardsHard,
        mcqRight,
        mcqDoneCount: mcqDone.length,
        mcqTotal: chMcqs.length,
        mcqAcc,
      };
    });
  }, [files, progress, subject]);

  const weakSpots = useMemo(() => {
    return chapterStats
      .filter((c) => (c.mcqAcc !== null && c.mcqAcc < 70) || c.cardsHard >= 2)
      .slice(0, 4);
  }, [chapterStats]);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-sm bg-slate-900 dark:bg-slate-900 text-slate-100 p-6 md:p-8 border border-slate-700/80 dark:border-slate-800">
        <div className={`h-1 w-full bg-gradient-to-r ${subject.accent} absolute top-0 left-0 right-0`} />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-mono uppercase tracking-wider font-semibold">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              ECE ING4 · {subject.name} · {progress.studyStreakDays}-day streak
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              {frenchMode
                ? `Maîtrisez les ${subject.chapters.length} chapitres de ${subject.name}`
                : `Master all ${subject.chapters.length} ${subject.name} modules before exam day.`}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">{subject.description}</p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              {subject.id === 'big-data' && (
                <button
                  type="button"
                  onClick={() => onNavigate('exam-focus')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer"
                >
                  <Compass className="w-4 h-4" /> Focus for Exam
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('mcq')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
              >
                <Target className="w-4 h-4" /> Start MCQ / Mock Exam
              </button>
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition cursor-pointer"
              >
                <Layers className="w-4 h-4" /> Review {metrics.dueCards} Due Cards
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tutor')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> Ask Gemini Tutor
              </button>
            </div>
          </div>

          {/* Exam Countdown & Readiness */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="p-4 rounded-xs bg-slate-800/80 border border-slate-700 text-center min-w-[140px]">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5" /> Exam In
              </div>
              <div className="text-3xl font-bold font-mono text-white">{daysUntilExam}d</div>
              <input
                type="date"
                value={progress.examDate}
                onChange={(e) => e.target.value && onUpdateExamDate(e.target.value)}
                className="mt-2 w-full text-[11px] bg-slate-900 border border-slate-700 rounded-xs px-2 py-1 text-slate-200 focus:outline-none focus:border-indigo-400"
                title="Set your exam date"
              />
            </div>

            <div className="p-4 rounded-xs bg-slate-800/80 border border-slate-700 text-center min-w-[140px] flex flex-col justify-center">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1 mb-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" /> Readiness
              </div>
              <div className="text-3xl font-bold font-mono text-emerald-400">
                {metrics.readiness}%
              </div>
              <div className="mt-2 h-1.5 w-full rounded-none bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-500"
                  style={{ width: `${metrics.readiness}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: frenchMode ? 'Cours lus' : 'Courses Read',
            value: `${metrics.readCourseCount} / ${metrics.totalCourses}`,
            sub: `${metrics.totalReadCount} of ${metrics.totalFiles} MD files`,
            icon: BookOpen,
            color: 'text-blue-500 bg-blue-500/10',
            tab: 'reader' as ActiveTab,
          },
          {
            label: frenchMode ? 'Flashcards maîtrisées' : 'Flashcards Mastered',
            value: `${metrics.masteredCards} / ${subject.flashcards.length}`,
            sub: `${metrics.dueCards} cards still need review`,
            icon: Layers,
            color: 'text-emerald-500 bg-emerald-500/10',
            tab: 'flashcards' as ActiveTab,
          },
          {
            label: frenchMode ? 'Précision QCM' : 'MCQ Accuracy',
            value: `${metrics.mcqPct}%`,
            sub: `${metrics.mcqCorrect} right / ${metrics.mcqAttempted} answered`,
            icon: Target,
            color: 'text-violet-500 bg-violet-500/10',
            tab: 'mcq' as ActiveTab,
          },
          {
            label: frenchMode ? 'Résumés (EN/FR)' : 'Course Resumes',
            value: `${subject.chapters.length} / ${subject.chapters.length} Ready`,
            sub: 'Includes Exam Cheat Sheet',
            icon: FileText,
            color: 'text-amber-500 bg-amber-500/10',
            tab: 'summaries' as ActiveTab,
          },
        ].map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onNavigate(kpi.tab)}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-2xl p-4 transition group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {kpi.label}
              </span>
              <span className={`p-2 rounded-xl ${kpi.color}`}>
                <kpi.icon className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-extrabold tracking-tight">{kpi.value}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{kpi.sub}</div>
          </button>
        ))}
      </section>

      {/* Weak Spots Radar */}
      {weakSpots.length > 0 && (
        <section className="bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4" /> Priority Review — Weak Spots Detected
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {weakSpots.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-amber-900/50"
              >
                <div>
                  <div className="text-xs font-bold">
                    Module {String(w.number).padStart(2, '0')} — {w.title}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {w.mcqAcc !== null ? `MCQ accuracy: ${w.mcqAcc}%` : ''}
                    {w.mcqAcc !== null && w.cardsHard > 0 ? ' · ' : ''}
                    {w.cardsHard > 0 ? `${w.cardsHard} hard/again flashcards` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('summaries', w.id)}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  Review <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Module Mastery Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight">
            All {subject.chapters.length} {subject.shortName} Modules
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('cheatsheet')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Open 1-Page Exam Cheat Sheet <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {chapterStats.map((ch) => {
            const cardPct = ch.cardsTotal ? Math.round((ch.cardsMastered / ch.cardsTotal) * 100) : 0;
            return (
              <div
                key={ch.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:shadow-md transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${ch.badge}`}>
                      Module {String(ch.number).padStart(2, '0')}
                    </span>
                    {ch.readCount === ch.totalFiles && ch.totalFiles > 0 && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-base leading-snug">{ch.title}</h3>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {ch.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {ch.readCount}/{ch.totalFiles}
                      </div>
                      <div>MD Read</div>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{cardPct}%</div>
                      <div>Cards</div>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {ch.mcqAcc !== null ? `${ch.mcqAcc}%` : '—'}
                      </div>
                      <div>
                        MCQ ({ch.mcqDoneCount}/{ch.mcqTotal})
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => onNavigate('reader', ch.id, ch.mainFileId)}
                    className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
                  >
                    Read
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('summaries', ch.id)}
                    className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('flashcards', ch.id)}
                    className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
                  >
                    Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('mcq', ch.id)}
                    className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
                  >
                    MCQ
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

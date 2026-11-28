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
  Flame,
  GraduationCap,
  Layers,
  Lock,
  Network,
  Shield,
  Target,
  Trophy,
} from 'lucide-react';
import type { CourseFile, StudyProgressState, SubjectBundle } from '../types';
import { SUBJECTS } from '../data/subjects';

interface SubjectsPortalViewProps {
  allFiles: CourseFile[];
  progress: StudyProgressState;
  frenchMode: boolean;
  onUpdateExamDate: (date: string) => void;
  onSelectSubject: (subjectId: string) => void;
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
  allFiles,
  progress,
  frenchMode,
  onUpdateExamDate,
  onSelectSubject,
}) => {
  const daysUntilExam = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(progress.examDate + 'T00:00:00');
    return Math.max(0, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  }, [progress.examDate]);

  const subjectCards = useMemo(() => {
    return SUBJECTS.map((subj) => {
      const files = allFiles.filter((f) => f.subjectId === subj.id);
      const courseFiles = files.filter((f) => f.kind === 'course');
      const readCourseCount = courseFiles.filter((f) => progress.readFiles.includes(f.id)).length;

      const cardsMastered = subj.flashcards.filter((c) => {
        const p = progress.flashcards[c.id];
        return p && (p.rating === 'good' || p.rating === 'easy');
      }).length;

      const mcqAttempts = subj.mcqs.filter((m) => progress.mcqHistory[m.id]);
      const mcqRight = mcqAttempts.filter((m) => progress.mcqHistory[m.id]?.correct).length;
      const mcqPct = mcqAttempts.length ? Math.round((mcqRight / mcqAttempts.length) * 100) : null;

      const readiness =
        subj.status === 'active'
          ? Math.round(
              (courseFiles.length ? (readCourseCount / courseFiles.length) * 30 : 0) +
                (subj.flashcards.length ? (cardsMastered / subj.flashcards.length) * 35 : 0) +
                (subj.mcqs.length ? (mcqRight / subj.mcqs.length) * 35 : 0)
            )
          : 0;

      return {
        subj,
        fileCount: files.length,
        readCourseCount,
        courseCount: courseFiles.length,
        cardsMastered,
        cardsTotal: subj.flashcards.length,
        mcqDone: mcqAttempts.length,
        mcqTotal: subj.mcqs.length,
        mcqPct,
        readiness,
      };
    });
  }, [allFiles, progress]);

  const globalTotals = useMemo(() => {
    const active = subjectCards.filter((c) => c.subj.status === 'active');
    const totalCards = active.reduce((a, b) => a + b.cardsTotal, 0);
    const totalCardsMastered = active.reduce((a, b) => a + b.cardsMastered, 0);
    const totalMcqs = active.reduce((a, b) => a + b.mcqTotal, 0);
    const totalMcqsDone = active.reduce((a, b) => a + b.mcqDone, 0);
    const avgReadiness = active.length
      ? Math.round(active.reduce((a, b) => a + b.readiness, 0) / active.length)
      : 0;
    return {
      activeCount: active.length,
      totalSlots: SUBJECTS.length,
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
              ECE ING4 · Exam Revision Portal · {globalTotals.activeCount} / {globalTotals.totalSlots}{' '}
              {frenchMode ? 'Matières prêtes' : 'Subjects Ready'}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              {frenchMode ? 'Choisissez votre matière à réviser' : 'Choose your subject to study'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {frenchMode
                ? 'Toutes vos 5 matières d\'examen réunies au même endroit : cours Markdown + traduction FR, résumés synthétiques, flashcards à répétition espacée, QCM chronométrés, fiches mémo et Gemini AI Tutor.'
                : 'All 5 exam subjects in one hub: compiled Markdown courses with FR/EN toggle, high-yield resumes, spaced-repetition flashcards, timed MCQ exam simulators, cheat sheets, and Gemini AI Tutor.'}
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

      {/* 5-Subject Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight">
            {frenchMode ? 'Vos 5 matières (ECE ING4)' : 'Your 5 Exam Subjects'}
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {globalTotals.activeCount} / {globalTotals.totalSlots}{' '}
            {frenchMode ? 'matières complètes' : 'subjects ready'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjectCards.map(
            ({
              subj,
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
              const isActive = subj.status === 'active';

              if (!isActive) {
                return (
                  <div
                    key={subj.id}
                    className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/40 p-6 flex flex-col justify-between gap-4 opacity-75"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center">
                          <IconComp className="w-5 h-5" />
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-500">
                          <Lock className="w-3 h-3" /> Slot 0{subj.slotNumber} / 07
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-slate-700 dark:text-slate-300">
                          {frenchMode ? `Matière ${subj.slotNumber} — Prête à ajouter` : subj.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {frenchMode
                            ? 'Déposez vos PDF, slides ou notes dans le dossier puis demandez-moi d\'ajouter cette matière.'
                            : subj.description}
                        </p>
                      </div>
                    </div>
                    <div className="text-[11px] font-medium text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                      {frenchMode ? 'En attente de ressources...' : 'Waiting for course files...'}
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => onSelectSubject(subj.id)}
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
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-xs bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/80 dark:border-slate-700">
                          0{subj.slotNumber} / 0{globalTotals.totalSlots} · {readiness}%
                        </span>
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
                        {subj.topics.map((t) => (
                          <span
                            key={t}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {courseCount} / {fileCount}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {frenchMode ? 'Cours / Fich.' : 'Courses/MD'}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {cardsMastered}/{cardsTotal}
                          </div>
                          <div className="text-[11px] text-slate-500">Flashcards</div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {mcqPct !== null ? `${mcqPct}%` : `${mcqDone}/${mcqTotal}`}
                          </div>
                          <div className="text-[11px] text-slate-500">MCQs</div>
                        </div>
                      </div>

                      {/* Readiness bar */}
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${subj.accent} transition-all duration-500`}
                          style={{ width: `${Math.max(4, readiness)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-50/50 dark:group-hover:bg-indigo-950/20 transition">
                    <span>{frenchMode ? 'Ouvrir cette matière' : 'Open Subject Workspace'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            }
          )}
        </div>
      </section>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  XCircle,
} from 'lucide-react';
import type { ExamRecord, MCQAttempt, MCQQuestion, SubjectBundle } from '../types';

interface MCQViewProps {
  subject: SubjectBundle;
  initialChapterId: string;
  history: Record<string, MCQAttempt>;
  examRecords: ExamRecord[];
  onRecordAnswer: (questionId: string, selectedIndex: number, correct: boolean) => void;
  onSaveExam: (record: ExamRecord) => void;
  onAskAI: (prompt: string, chapterId?: string) => void;
}

type Mode = 'practice' | 'exam';

export const MCQView: React.FC<MCQViewProps> = ({
  subject,
  initialChapterId,
  history,
  examRecords,
  onRecordAnswer,
  onSaveExam,
  onAskAI,
}) => {
  const allMcqs = subject.mcqs;
  const chapters = subject.chapters;
  const subjectExams = examRecords.filter(
    (r) => (r.subjectId || 'big-data') === subject.id
  );
  const [mode, setMode] = useState<Mode>('practice');

  // Practice State
  const [chapterFilter, setChapterFilter] = useState<string>(initialChapterId || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'hard'>('all');
  const [onlyMissed, setOnlyMissed] = useState(false);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);

  // Exam Simulator State
  const [examSize, setExamSize] = useState<number>(20);
  const [examRunning, setExamRunning] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examQuestions, setExamQuestions] = useState<MCQQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examFlagged, setExamFlagged] = useState<Record<string, boolean>>({});
  const [examCurrentIdx, setExamCurrentIdx] = useState(0);
  const [examSecondsLeft, setExamSecondsLeft] = useState(20 * 60);
  const [examStartTime, setExamStartTime] = useState<number>(0);

  useEffect(() => {
    if (initialChapterId) {
      setChapterFilter(initialChapterId);
      setPracticeIdx(0);
      setSelectedChoice(null);
      setMode('practice');
    }
  }, [initialChapterId]);

  // Countdown timer for exam mode
  useEffect(() => {
    if (!examRunning || examSubmitted) return;
    const timer = window.setInterval(() => {
      setExamSecondsLeft((sec) => {
        if (sec <= 1) {
          clearInterval(timer);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examRunning, examSubmitted]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (examRunning && !examSubmitted && examSecondsLeft === 0) {
      handleSubmitExam();
    }
  }, [examSecondsLeft, examRunning, examSubmitted]);

  const practicePool = useMemo(() => {
    return allMcqs.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (difficultyFilter === 'hard' && q.difficulty !== 'hard') return false;
      if (onlyMissed) {
        const h = history[q.id];
        return !h || !h.correct;
      }
      return true;
    });
  }, [allMcqs, chapterFilter, difficultyFilter, onlyMissed, history]);

  const safePracticeIdx = practicePool.length > 0 ? Math.min(practiceIdx, practicePool.length - 1) : 0;
  const activeQ = practicePool[safePracticeIdx];

  const handlePracticeSelect = (idx: number) => {
    if (selectedChoice !== null || !activeQ) return;
    setSelectedChoice(idx);
    onRecordAnswer(activeQ.id, idx, idx === activeQ.correctIndex);
  };

  const handleStartExam = () => {
    const shuffled = [...allMcqs].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, Math.min(examSize, shuffled.length));
    setExamQuestions(picked);
    setExamAnswers({});
    setExamFlagged({});
    setExamCurrentIdx(0);
    setExamSecondsLeft(picked.length * 45); // 45s per question
    setExamStartTime(Date.now());
    setExamSubmitted(false);
    setExamRunning(true);
  };

  const handleSubmitExam = () => {
    if (examSubmitted || examQuestions.length === 0) return;
    let correct = 0;
    const byChapter: Record<number, { correct: number; total: number }> = {};
    for (const q of examQuestions) {
      const ans = examAnswers[q.id];
      const isRight = ans === q.correctIndex;
      if (isRight) correct++;
      if (!byChapter[q.chapterNumber]) byChapter[q.chapterNumber] = { correct: 0, total: 0 };
      byChapter[q.chapterNumber].total++;
      if (isRight) byChapter[q.chapterNumber].correct++;
      if (ans !== undefined) {
        onRecordAnswer(q.id, ans, isRight);
      }
    }
    const durationSec = Math.max(1, Math.round((Date.now() - examStartTime) / 1000));
    onSaveExam({
      id: `exam-${Date.now()}`,
      subjectId: subject.id,
      date: Date.now(),
      total: examQuestions.length,
      correct,
      durationSec,
      byChapter,
    });
    setExamSubmitted(true);
    setExamRunning(false);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const accuracyStats = useMemo(() => {
    const attempted = allMcqs.map((q) => history[q.id]).filter(Boolean);
    const correct = attempted.filter((a) => a.correct).length;
    return {
      attempted: attempted.length,
      correct,
      pct: attempted.length ? Math.round((correct / attempted.length) * 100) : 0,
    };
  }, [allMcqs, history]);

  const difficultyBadge = (d: MCQQuestion['difficulty']) => {
    if (d === 'easy') return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    if (d === 'medium') return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
    return 'bg-rose-500/10 text-rose-600 dark:text-rose-400';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Mode Switcher Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Interactive MCQ & Exam Simulator</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {allMcqs.length} exam-grade {subject.name} questions · Accuracy:{' '}
            <strong className="text-indigo-600 dark:text-indigo-400">
              {accuracyStats.pct}% ({accuracyStats.correct}/{accuracyStats.attempted})
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('practice')}
            className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
              mode === 'practice'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Target className="w-3.5 h-3.5" /> Practice Mode
          </button>
          <button
            type="button"
            onClick={() => setMode('exam')}
            className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
              mode === 'exam'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Timer className="w-3.5 h-3.5" /> Timed Mock Exam
          </button>
        </div>
      </div>

      {/* ==================== PRACTICE MODE ==================== */}
      {mode === 'practice' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <select
              value={chapterFilter}
              onChange={(e) => {
                setChapterFilter(e.target.value);
                setPracticeIdx(0);
                setSelectedChoice(null);
              }}
              className="text-sm rounded-xl px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All {chapters.length} Modules ({allMcqs.length} questions)</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Module {String(ch.number).padStart(2, '0')} — {ch.title}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setDifficultyFilter((d) => (d === 'all' ? 'hard' : 'all'));
                  setPracticeIdx(0);
                  setSelectedChoice(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  difficultyFilter === 'hard'
                    ? 'bg-rose-500/15 border-rose-500/50 text-rose-600 dark:text-rose-400'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {difficultyFilter === 'hard' ? 'Hard Mode: ON' : 'Hard Only'}
              </button>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyMissed}
                  onChange={(e) => {
                    setOnlyMissed(e.target.checked);
                    setPracticeIdx(0);
                    setSelectedChoice(null);
                  }}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Focus on missed / unanswered only
              </label>
            </div>
          </div>

          {activeQ ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    Module {String(activeQ.chapterNumber).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {activeQ.topic}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${difficultyBadge(activeQ.difficulty)}`}>
                    {activeQ.difficulty}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-500">
                  Question {safePracticeIdx + 1} / {practicePool.length}
                </span>
              </div>

              <h2 className="text-lg md:text-xl font-bold leading-snug">{activeQ.question}</h2>

              {activeQ.code && (
                <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs md:text-sm font-mono overflow-x-auto leading-relaxed border border-slate-800">
                  <code>{activeQ.code}</code>
                </pre>
              )}

              <div className="space-y-3">
                {activeQ.options.map((opt, idx) => {
                  const answered = selectedChoice !== null;
                  const isSelected = selectedChoice === idx;
                  const isCorrect = idx === activeQ.correctIndex;
                  const isCodeOption = opt.includes('\n');

                  let style =
                    'border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20';
                  if (answered) {
                    if (isCorrect) {
                      style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                    } else if (isSelected && !isCorrect) {
                      style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                    } else {
                      style = 'border-slate-200 dark:border-slate-800 opacity-55';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handlePracticeSelect(idx)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition flex items-start gap-3 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span
                        className={`flex-1 leading-relaxed ${
                          isCodeOption
                            ? 'text-xs md:text-sm font-mono whitespace-pre-wrap'
                            : 'text-sm md:text-base'
                        }`}
                      >
                        {opt}
                      </span>
                      {answered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      )}
                      {answered && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedChoice !== null && (
                <div
                  className={`p-4 rounded-xl border text-sm leading-relaxed space-y-2 ${
                    selectedChoice === activeQ.correctIndex
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">
                      {selectedChoice === activeQ.correctIndex ? 'Correct!' : 'Not quite — here is why:'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onAskAI(
                          `Explain this MCQ question and why the right answer is "${activeQ.options[activeQ.correctIndex]}":\n\nQuestion: ${activeQ.question}`,
                          activeQ.chapterId
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor
                    </button>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{activeQ.explanation}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPracticeIdx((i) => (i - 1 + practicePool.length) % practicePool.length);
                    setSelectedChoice(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPracticeIdx((i) => (i + 1) % practicePool.length);
                    setSelectedChoice(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition cursor-pointer"
                >
                  Next Question
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Award className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold">You aced every question in this filter!</h3>
              <button
                type="button"
                onClick={() => setOnlyMissed(false)}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
              >
                Practice All Questions
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== EXAM SIMULATOR MODE ==================== */}
      {mode === 'exam' && !examRunning && !examSubmitted && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <Timer className="w-7 h-7" />
            </div>
            <div className="space-y-2 max-w-lg mx-auto">
              <h2 className="text-xl font-bold">Timed Mock Exam Simulator</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Simulates real exam conditions across all {chapters.length} {subject.name} modules: randomized questions, countdown timer, flag-for-review, and a full /20 grade report.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 flex-wrap">
              {[15, 25, Math.min(40, allMcqs.length)].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setExamSize(n)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition cursor-pointer ${
                    examSize === n
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  {n} Questions ({Math.round((n * 45) / 60)} min)
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleStartExam}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-sm transition cursor-pointer"
            >
              <Play className="w-4 h-4" /> Start Mock Exam
            </button>
          </div>

          {subjectExams.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Recent Mock Exam Attempts
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {subjectExams.slice(0, 5).map((rec) => {
                  const grade20 = ((rec.correct / rec.total) * 20).toFixed(1);
                  const pct = Math.round((rec.correct / rec.total) * 100);
                  return (
                    <div key={rec.id} className="py-3 flex items-center justify-between text-sm">
                      <span className="text-slate-600 dark:text-slate-400">
                        {new Date(rec.date).toLocaleDateString()} · {rec.total} questions ({Math.round(rec.durationSec / 60)}m {rec.durationSec % 60}s)
                      </span>
                      <div className="flex items-center gap-3 font-mono font-bold">
                        <span className={pct >= 70 ? 'text-emerald-500' : pct >= 50 ? 'text-amber-500' : 'text-rose-500'}>
                          {grade20} / 20
                        </span>
                        <span className="text-xs text-slate-400">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'exam' && examRunning && examQuestions[examCurrentIdx] && (
        <div className="space-y-5">
          {/* Top Exam Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-sm font-bold ${
                  examSecondsLeft < 120
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <Clock className="w-4 h-4" /> {formatTime(examSecondsLeft)}
              </span>
              <span className="text-xs text-slate-500">
                Answered: <strong>{Object.keys(examAnswers).length}</strong> / {examQuestions.length}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSubmitExam}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer"
            >
              Submit Exam
            </button>
          </div>

          {/* Question Palette */}
          <div className="flex flex-wrap gap-1.5">
            {examQuestions.map((q, idx) => {
              const answered = examAnswers[q.id] !== undefined;
              const flagged = examFlagged[q.id];
              const current = idx === examCurrentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setExamCurrentIdx(idx)}
                  className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition relative cursor-pointer ${
                    current
                      ? 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                      : answered
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  {idx + 1}
                  {flagged && (
                    <span className="w-2 h-2 rounded-full bg-amber-400 absolute -top-0.5 -right-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Exam Question */}
          {(() => {
            const q = examQuestions[examCurrentIdx];
            const chosen = examAnswers[q.id];
            const flagged = Boolean(examFlagged[q.id]);
            return (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Question {examCurrentIdx + 1} of {examQuestions.length} · Module {String(q.chapterNumber).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExamFlagged((f) => ({ ...f, [q.id]: !f[q.id] }))}
                    className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                      flagged
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" /> {flagged ? 'Flagged' : 'Flag for review'}
                  </button>
                </div>

                <h2 className="text-lg md:text-xl font-bold">{q.question}</h2>

                {q.code && (
                  <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs md:text-sm font-mono overflow-x-auto leading-relaxed border border-slate-800">
                    <code>{q.code}</code>
                  </pre>
                )}

                <div className="space-y-3">
                  {q.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setExamAnswers((a) => ({ ...a, [q.id]: idx }))}
                      className={`w-full text-left p-4 rounded-xl border-2 transition flex items-start gap-3 cursor-pointer ${
                        chosen === idx
                          ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span
                        className={
                          opt.includes('\n')
                            ? 'text-xs md:text-sm font-mono whitespace-pre-wrap'
                            : 'text-sm md:text-base'
                        }
                      >
                        {opt}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    disabled={examCurrentIdx === 0}
                    onClick={() => setExamCurrentIdx((i) => Math.max(0, i - 1))}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  {examCurrentIdx < examQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setExamCurrentIdx((i) => i + 1)}
                      className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                    >
                      Finish & Grade Exam
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {mode === 'exam' && examSubmitted && (
        <div className="space-y-6">
          {(() => {
            const correct = examQuestions.filter((q) => examAnswers[q.id] === q.correctIndex).length;
            const pct = Math.round((correct / examQuestions.length) * 100);
            const grade20 = ((correct / examQuestions.length) * 20).toFixed(1);
            return (
              <div className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-2xl p-8 flex flex-wrap items-center justify-between gap-6">
                <div>
                  <span className="text-xs uppercase tracking-widest font-bold text-indigo-200">
                    Mock Exam Results
                  </span>
                  <h2 className="text-4xl font-extrabold mt-1">
                    {grade20} / 20 <span className="text-xl font-semibold opacity-80">({pct}%)</span>
                  </h2>
                  <p className="text-sm text-indigo-100 mt-1">
                    You answered {correct} out of {examQuestions.length} questions correctly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setExamSubmitted(false);
                    setExamRunning(false);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Take Another Exam
                </button>
              </div>
            );
          })()}

          {/* Detailed Question Review */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Full Answer Review</h3>
            {examQuestions.map((q, idx) => {
              const userAns = examAnswers[q.id];
              const isRight = userAns === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`bg-white dark:bg-slate-900 border-l-4 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-2 ${
                    isRight ? 'border-l-emerald-500' : 'border-l-rose-500'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Q{idx + 1} · Module {String(q.chapterNumber).padStart(2, '0')} · {q.topic}
                    </span>
                    <span className={isRight ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                      {isRight ? 'Correct' : userAns === undefined ? 'Unanswered' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="font-semibold text-sm md:text-base">{q.question}</p>
                  {q.code && (
                    <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                      <code>{q.code}</code>
                    </pre>
                  )}
                  {!isRight && userAns !== undefined && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">
                      Your answer: {q.options[userAns]}
                    </p>
                  )}
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    Correct answer: {q.options[q.correctIndex]}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

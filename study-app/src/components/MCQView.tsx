import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Flag,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  Timer,
  XCircle,
} from 'lucide-react';
import type { ExamRecord, MCQAttempt, MCQQuestion, SubjectBundle } from '../types';
import { MathText } from './MathText';

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function remapOptionLetters(text: string, origToNewLetter: Record<string, string>): string {
  return text.replace(
    /\b(Options?\s+)([A-D](?:(?:\s*,\s*(?:and|&)\s+|\s*,\s*|\s+(?:and|&)\s+|\s*&\s*)[A-D])*)\b/g,
    (_full, prefix: string, lettersGroup: string) => {
      const remapped = lettersGroup.replace(/[A-D]/g, (letter) => origToNewLetter[letter] ?? letter);
      return `${prefix}${remapped}`;
    }
  );
}

function shuffleQuestionOptions(q: MCQQuestion): MCQQuestion {
  const count = q.options.length;
  if (count <= 1) return q;

  const perm = shuffleArray(Array.from({ length: count }, (_, i) => i));
  const options = perm.map((origIdx) => q.options[origIdx]) as MCQQuestion['options'];
  const correctIndex = perm.indexOf(q.correctIndex);

  const origToNewLetter: Record<string, string> = {};
  perm.forEach((origIdx, newIdx) => {
    origToNewLetter[String.fromCharCode(65 + origIdx)] = String.fromCharCode(65 + newIdx);
  });

  return {
    ...q,
    options,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
    explanation: remapOptionLetters(q.explanation, origToNewLetter),
  };
}

interface MCQViewProps {
  subject: SubjectBundle;
  initialChapterId: string;
  history: Record<string, MCQAttempt>;
  examRecords: ExamRecord[];
  onRecordAnswer: (questionId: string, selectedIndex: number, correct: boolean) => void;
  onSaveExam: (record: ExamRecord) => void;
  onAskAI: (prompt: string, chapterId?: string) => void;
}

type Mode = 'practice' | 'missed' | 'exam';
type PracticeFilterMode = 'all' | 'missed_or_new' | 'missed_only';

interface SessionAnswer {
  selectedIndex: number;
  correct: boolean;
}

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
  const [practiceFilter, setPracticeFilter] = useState<PracticeFilterMode>('all');
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [shuffleOrder, setShuffleOrder] = useState(false);

  // Snapshot of prior history at the start of a practice series so cards keep their
  // truthful "Last time: Correct / Missed" badge and pools don't jump mid-series.
  const [priorHistory, setPriorHistory] = useState<Record<string, MCQAttempt>>(() => ({ ...history }));
  const [sessionResults, setSessionResults] = useState<Record<string, SessionAnswer>>({});
  const [practiceFinished, setPracticeFinished] = useState(false);

  // Missed & To Rework State
  const [missedTopicFilter, setMissedTopicFilter] = useState<string>('all');
  const [revealedMissedIds, setRevealedMissedIds] = useState<Record<string, boolean>>({});
  const [revealAllMissed, setRevealAllMissed] = useState(false);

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

  const startFreshSeries = (opts?: { reshuffle?: boolean; randomizeOrder?: boolean }) => {
    setPriorHistory({ ...history });
    setSessionResults({});
    setPracticeIdx(0);
    setPracticeFinished(false);
    if (opts?.randomizeOrder !== undefined) {
      setShuffleOrder(opts.randomizeOrder);
    }
    if (opts?.reshuffle) {
      setShuffleSeed((s) => s + 1);
    }
  };

  useEffect(() => {
    setChapterFilter(initialChapterId || 'all');
    setDifficultyFilter('all');
    setPracticeFilter('all');
    setPracticeIdx(0);
    setPracticeFinished(false);
    setSessionResults({});
    setPriorHistory({ ...history });
    setShuffleOrder(false);
    setMissedTopicFilter('all');
    setRevealedMissedIds({});
    setRevealAllMissed(false);
    setExamRunning(false);
    setExamSubmitted(false);
    setExamQuestions([]);
  }, [subject.id]);

  useEffect(() => {
    if (initialChapterId) {
      setChapterFilter(initialChapterId);
      setPracticeIdx(0);
      setPracticeFinished(false);
      setSessionResults({});
      setPriorHistory({ ...history });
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

  // Shuffle every question's A/B/C/D options on load and on reshuffle (never on history change)
  const shuffledPracticeMcqs = useMemo(() => {
    const withShuffledOptions = allMcqs.map(shuffleQuestionOptions);
    return shuffleOrder ? shuffleArray(withShuffledOptions) : withShuffledOptions;
  }, [allMcqs, shuffleSeed, shuffleOrder]);

  // Practice pool filters against priorHistory snapshot so answering a question never causes
  // the current card to disappear or jump to another index mid-series.
  const practicePool = useMemo(() => {
    return shuffledPracticeMcqs.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (difficultyFilter === 'hard' && q.difficulty !== 'hard') return false;
      if (practiceFilter === 'missed_or_new') {
        const h = priorHistory[q.id];
        return !h || !h.correct;
      }
      if (practiceFilter === 'missed_only') {
        const h = priorHistory[q.id];
        return Boolean(h && !h.correct);
      }
      return true;
    });
  }, [shuffledPracticeMcqs, chapterFilter, difficultyFilter, practiceFilter, priorHistory]);

  const safePracticeIdx = practicePool.length > 0 ? Math.min(practiceIdx, practicePool.length - 1) : 0;
  const activeQ = practicePool[safePracticeIdx];
  const currentSessionAnswer = activeQ ? sessionResults[activeQ.id] : undefined;
  const selectedChoice = currentSessionAnswer ? currentSessionAnswer.selectedIndex : null;
  const activePriorAttempt = activeQ ? priorHistory[activeQ.id] : undefined;

  // Live stats for the current Practice series
  const sessionStats = useMemo(() => {
    let good = 0;
    let bad = 0;
    const missedQuestionsInRun: MCQQuestion[] = [];
    for (const q of practicePool) {
      const res = sessionResults[q.id];
      if (!res) continue;
      if (res.correct) {
        good++;
      } else {
        bad++;
        missedQuestionsInRun.push(q);
      }
    }
    const answered = good + bad;
    const skipped = Math.max(0, practicePool.length - answered);
    const pct = answered > 0 ? Math.round((good / answered) * 100) : 0;
    return { good, bad, answered, skipped, pct, missedQuestionsInRun };
  }, [practicePool, sessionResults]);

  // Live Missed Questions across the entire active subject (for the "Missed & To Rework" tab)
  const allMissedQuestions = useMemo(() => {
    return shuffledPracticeMcqs.filter((q) => {
      const h = history[q.id];
      return Boolean(h && !h.correct);
    });
  }, [shuffledPracticeMcqs, history]);

  const missedByNotion = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        chapterId: string;
        chapterNumber: number;
        topic: string;
        questions: MCQQuestion[];
      }
    >();
    for (const q of allMissedQuestions) {
      const key = `${q.chapterId}::${q.topic}`;
      const existing = map.get(key);
      if (existing) {
        existing.questions.push(q);
      } else {
        map.set(key, {
          key,
          chapterId: q.chapterId,
          chapterNumber: q.chapterNumber,
          topic: q.topic,
          questions: [q],
        });
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => b.questions.length - a.questions.length || a.chapterNumber - b.chapterNumber
    );
  }, [allMissedQuestions]);

  const filteredMissedQuestions = useMemo(() => {
    if (missedTopicFilter === 'all') return allMissedQuestions;
    return allMissedQuestions.filter(
      (q) => `${q.chapterId}::${q.topic}` === missedTopicFilter
    );
  }, [allMissedQuestions, missedTopicFilter]);

  const handlePracticeSelect = (idx: number) => {
    if (selectedChoice !== null || !activeQ) return;
    const isRight = idx === activeQ.correctIndex;
    setSessionResults((prev) => ({
      ...prev,
      [activeQ.id]: { selectedIndex: idx, correct: isRight },
    }));
    onRecordAnswer(activeQ.id, idx, isRight);
  };

  const handlePracticeMissedFromTab = (topicKey?: string) => {
    setMode('practice');
    if (topicKey && topicKey !== 'all') {
      const targetChapterId = topicKey.split('::')[0];
      setChapterFilter(targetChapterId);
    } else {
      setChapterFilter('all');
    }
    setDifficultyFilter('all');
    setPracticeFilter('missed_only');
    startFreshSeries({ reshuffle: true });
  };

  const handleStartExam = () => {
    const shuffled = shuffleArray(allMcqs);
    const picked = shuffled
      .slice(0, Math.min(examSize, shuffled.length))
      .map(shuffleQuestionOptions);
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

  const activeChapterLabel = useMemo(() => {
    if (chapterFilter === 'all') return `All ${chapters.length} Modules`;
    const ch = chapters.find((c) => c.id === chapterFilter);
    return ch ? `Module ${String(ch.number).padStart(2, '0')} — ${ch.title}` : 'Filtered Series';
  }, [chapterFilter, chapters]);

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

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold flex-wrap">
          <button
            type="button"
            onClick={() => setMode('practice')}
            className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
              mode === 'practice'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Target className="w-3.5 h-3.5" /> Practice
          </button>
          <button
            type="button"
            onClick={() => setMode('missed')}
            className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
              mode === 'missed'
                ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Missed & Rework
            {allMissedQuestions.length > 0 && (
              <span className="ml-0.5 px-1.5 py-0.25 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 font-mono text-[11px] font-bold">
                {allMissedQuestions.length}
              </span>
            )}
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
            <Timer className="w-3.5 h-3.5" /> Mock Exam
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
                startFreshSeries();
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

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => startFreshSeries({ reshuffle: true, randomizeOrder: true })}
                title="Randomize question order and A/B/C/D answer positions"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" /> Reshuffle
              </button>

              <button
                type="button"
                onClick={() => {
                  setDifficultyFilter((d) => (d === 'all' ? 'hard' : 'all'));
                  startFreshSeries();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  difficultyFilter === 'hard'
                    ? 'bg-rose-500/15 border-rose-500/50 text-rose-600 dark:text-rose-400'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {difficultyFilter === 'hard' ? 'Hard Mode: ON' : 'Hard Only'}
              </button>

              <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setPracticeFilter('all');
                    startFreshSeries();
                  }}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    practiceFilter === 'all'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPracticeFilter('missed_or_new');
                    startFreshSeries();
                  }}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    practiceFilter === 'missed_or_new'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Missed & New
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPracticeFilter('missed_only');
                    startFreshSeries();
                  }}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                    practiceFilter === 'missed_only'
                      ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Missed Only
                  {allMissedQuestions.length > 0 && (
                    <span className="font-mono text-[10px] opacity-80">({allMissedQuestions.length})</span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* ---- END OF SERIES SUMMARY ---- */}
          {practiceFinished && practicePool.length > 0 ? (
            <div className="space-y-5">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Practice Series Complete
                    </span>
                    <h2 className="text-2xl font-bold mt-1">{activeChapterLabel}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      Answered {sessionStats.answered} of {practicePool.length} questions
                      {sessionStats.skipped > 0 ? ` (${sessionStats.skipped} skipped)` : ''}.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startFreshSeries({ reshuffle: true })}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" /> Do the Quiz Again
                    </button>
                    {sessionStats.missedQuestionsInRun.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setPracticeFilter('missed_only');
                          startFreshSeries({ reshuffle: true });
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 text-sm font-semibold transition cursor-pointer"
                      >
                        <AlertTriangle className="w-4 h-4" /> Retry Missed ({sessionStats.missedQuestionsInRun.length})
                      </button>
                    )}
                  </div>
                </div>

                {/* Good / Bad / Accuracy KPI Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      <span>Good Answers</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="text-3xl font-extrabold font-mono text-emerald-700 dark:text-emerald-300">
                      {sessionStats.good}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                      <span>Bad Answers</span>
                      <XCircle className="w-4 h-4" />
                    </div>
                    <div className="text-3xl font-extrabold font-mono text-rose-700 dark:text-rose-300">
                      {sessionStats.bad}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                      <span>Accuracy</span>
                      <Award className="w-4 h-4" />
                    </div>
                    <div className="text-3xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300">
                      {sessionStats.pct}%
                    </div>
                  </div>
                </div>

                {/* Progress Bar Visual */}
                {sessionStats.answered > 0 && (
                  <div className="space-y-1.5">
                    <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                      <div
                        className="bg-emerald-500 h-full transition-all"
                        style={{ width: `${(sessionStats.good / sessionStats.answered) * 100}%` }}
                      />
                      <div
                        className="bg-rose-500 h-full transition-all"
                        style={{ width: `${(sessionStats.bad / sessionStats.answered) * 100}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {sessionStats.pct >= 80
                          ? 'Strong mastery on this series.'
                          : sessionStats.pct >= 50
                            ? 'Solid progress — rework the missed notions below.'
                            : 'Good diagnostic run — focus on the missed notions below before retrying.'}
                      </span>
                      {allMissedQuestions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setMode('missed')}
                          className="text-rose-600 dark:text-rose-400 font-semibold hover:underline cursor-pointer"
                        >
                          Open All Missed Notions ({allMissedQuestions.length}) →
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Missed Questions from THIS series */}
              {sessionStats.missedQuestionsInRun.length > 0 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-500" />
                        Notions Missed in This Series ({sessionStats.missedQuestionsInRun.length})
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Review these concepts before doing the quiz again.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const topics = Array.from(
                          new Set(
                            sessionStats.missedQuestionsInRun.map(
                              (q) => `Module ${String(q.chapterNumber).padStart(2, '0')} (${q.topic})`
                            )
                          )
                        ).join(', ');
                        onAskAI(
                          `I just finished a ${subject.name} MCQ series and missed questions on these notions: ${topics}. Give me a crisp, exam-focused recap of each notion and common traps to avoid.`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-500/20 transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor to Recap
                    </button>
                  </div>

                  <div className="space-y-3">
                    {sessionStats.missedQuestionsInRun.map((q) => {
                      const res = sessionResults[q.id];
                      return (
                        <div
                          key={q.id}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 border-l-4 border-l-rose-500 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono font-semibold">
                                Module {String(q.chapterNumber).padStart(2, '0')}
                              </span>
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                {q.topic}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onAskAI(
                                  `Help me understand this ${subject.name} notion ("${q.topic}"). I missed this question:\n\n${q.question}\n\nCorrect answer: ${q.options[q.correctIndex]}`,
                                  q.chapterId
                                )
                              }
                              className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" /> Explain Notion
                            </button>
                          </div>
                          <p className="text-sm font-semibold"><MathText text={q.question} /></p>
                          {q.code && (
                            <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                              <code>{q.code}</code>
                            </pre>
                          )}
                          {res && (
                            <p className="text-xs text-rose-600 dark:text-rose-400">
                              Your answer ({String.fromCharCode(65 + res.selectedIndex)}): <MathText text={q.options[res.selectedIndex]} />
                            </p>
                          )}
                          <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                            Correct answer ({String.fromCharCode(65 + q.correctIndex)}): <MathText text={q.options[q.correctIndex]} />
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400"><MathText text={q.explanation} /></p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : activeQ ? (
            /* ---- ACTIVE PRACTICE QUESTION CARD ---- */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    Module {String(activeQ.chapterNumber).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {activeQ.topic}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${difficultyBadge(activeQ.difficulty)}`}>
                    {activeQ.difficulty}
                  </span>

                  {/* Previous Attempt Status Badge */}
                  {activePriorAttempt ? (
                    activePriorAttempt.correct ? (
                      <span
                        title="Status from your previous attempt"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Last time: Correct
                      </span>
                    ) : (
                      <span
                        title="Status from your previous attempt"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25"
                      >
                        <XCircle className="w-3 h-3" /> Last time: Missed
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                      New
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  {sessionStats.answered > 0 && (
                    <span className="text-slate-500">
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓ {sessionStats.good}</span>
                      {' · '}
                      <span className="text-rose-600 dark:text-rose-400 font-bold">✗ {sessionStats.bad}</span>
                    </span>
                  )}
                  <span className="text-slate-500">
                    Question {safePracticeIdx + 1} / {practicePool.length}
                  </span>
                </div>
              </div>

              <h2 className="text-lg md:text-xl font-bold leading-snug">
                <MathText text={activeQ.question} />
              </h2>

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
                        {isCodeOption ? opt : <MathText text={opt} />}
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
                  <p className="text-slate-700 dark:text-slate-300">
                    <MathText text={activeQ.explanation} />
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={safePracticeIdx === 0}
                  onClick={() => setPracticeIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-40 cursor-pointer disabled:cursor-default"
                >
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {sessionStats.answered > 0 && safePracticeIdx < practicePool.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setPracticeFinished(true)}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      Finish Series ({sessionStats.answered}/{practicePool.length})
                    </button>
                  )}

                  {safePracticeIdx < practicePool.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setPracticeIdx((i) => Math.min(practicePool.length - 1, i + 1))}
                      className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition cursor-pointer"
                    >
                      Next Question
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPracticeFinished(true)}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition cursor-pointer"
                    >
                      Finish Series & See Results
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Award className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold">
                {practiceFilter === 'missed_only'
                  ? 'No missed questions in this filter!'
                  : 'You aced every question in this filter!'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setPracticeFilter('all');
                  startFreshSeries();
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
              >
                Practice All Questions
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== MISSED & TO REWORK MODE ==================== */}
      {mode === 'missed' && (
        <div className="space-y-5">
          {allMissedQuestions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Award className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold">No Missed Questions Yet</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {accuracyStats.attempted === 0
                  ? `Start a Practice series or Timed Mock Exam in ${subject.name}. Any question you miss will automatically be collected here by notion so you know exactly what to rework.`
                  : `You currently have 0 missed questions across ${accuracyStats.attempted} attempted ${subject.name} questions.`}
              </p>
              <button
                type="button"
                onClick={() => setMode('practice')}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition cursor-pointer"
              >
                Go to Practice Mode
              </button>
            </div>
          ) : (
            <>
              {/* Header + Actions */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-rose-500" />
                    Notions to Rework — {subject.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    <strong>{allMissedQuestions.length}</strong> missed question{allMissedQuestions.length > 1 ? 's' : ''} across{' '}
                    <strong>{missedByNotion.length}</strong> notion{missedByNotion.length > 1 ? 's' : ''}. Answer them correctly in Practice or Mock Exam to clear them from this list.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !revealAllMissed;
                      setRevealAllMissed(next);
                      setRevealedMissedIds({});
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300 transition cursor-pointer"
                  >
                    {revealAllMissed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {revealAllMissed ? 'Hide All Answers' : 'Reveal All Answers'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const summaryList = missedByNotion
                        .slice(0, 8)
                        .map((n) => `Module ${String(n.chapterNumber).padStart(2, '0')} — ${n.topic} (${n.questions.length} missed)`)
                        .join('\n- ');
                      onAskAI(
                        `Here are the ${subject.name} notions I missed most in MCQs:\n- ${summaryList}\n\nBuild me a targeted revision sheet covering these exact concepts, key rules, and exam traps.`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-500/15 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> AI Revision Plan
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePracticeMissedFromTab(missedTopicFilter)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Practice Missed ({filteredMissedQuestions.length})
                  </button>
                </div>
              </div>

              {/* Notions Breakdown Pills */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Filter by Notion to Rework
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMissedTopicFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      missedTopicFilter === 'all'
                        ? 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    All Notions ({allMissedQuestions.length})
                  </button>
                  {missedByNotion.map((n) => {
                    const active = missedTopicFilter === n.key;
                    return (
                      <button
                        key={n.key}
                        type="button"
                        onClick={() => setMissedTopicFilter(active ? 'all' : n.key)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                          active
                            ? 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300'
                            : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-75">
                          M{String(n.chapterNumber).padStart(2, '0')}
                        </span>
                        <span>{n.topic}</span>
                        <span className="px-1.5 py-0.25 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 font-mono text-[10px] font-bold">
                          {n.questions.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Missed Questions Cards */}
              <div className="space-y-4">
                {filteredMissedQuestions.map((q) => {
                  const attempt = history[q.id];
                  const isRevealed = revealAllMissed || Boolean(revealedMissedIds[q.id]);
                  return (
                    <div
                      key={q.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-l-4 border-l-rose-500 rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                            Module {String(q.chapterNumber).padStart(2, '0')}
                          </span>
                          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-300">
                            Notion: {q.topic}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${difficultyBadge(q.difficulty)}`}>
                            {q.difficulty}
                          </span>
                        </div>
                        {attempt?.timestamp && (
                          <span className="text-[11px] font-mono text-slate-400">
                            Missed {new Date(attempt.timestamp).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      <p className="text-sm md:text-base font-semibold leading-snug">
                        <MathText text={q.question} />
                      </p>

                      {q.code && (
                        <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800">
                          <code>{q.code}</code>
                        </pre>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedMissedIds((prev) => ({
                              ...prev,
                              [q.id]: !isRevealed,
                            }))
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          {isRevealed ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" /> Hide Answer & Explanation
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" /> Show Answer & Explanation
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onAskAI(
                              `Explain this ${subject.name} concept ("${q.topic}") and why the right answer to the following question is "${q.options[q.correctIndex]}":\n\nQuestion: ${q.question}`,
                              q.chapterId
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor
                        </button>
                      </div>

                      {isRevealed && (
                        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                          <div className="space-y-1.5">
                            {q.options.map((opt, idx) => {
                              const isCorrect = idx === q.correctIndex;
                              return (
                                <div
                                  key={idx}
                                  className={`p-2.5 rounded-lg border text-xs md:text-sm flex items-start gap-2.5 ${
                                    isCorrect
                                      ? 'border-emerald-500/60 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-medium'
                                      : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  <span className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                                    {String.fromCharCode(65 + idx)}
                                  </span>
                                  <span className={`flex-1 ${opt.includes('\n') ? 'font-mono text-xs whitespace-pre-wrap' : ''}`}>
                                    {opt.includes('\n') ? opt : <MathText text={opt} />}
                                  </span>
                                  {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
                                </div>
                              );
                            })}
                          </div>
                          <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/50 text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            <strong className="text-emerald-700 dark:text-emerald-400">Explanation: </strong>
                            <MathText text={q.explanation} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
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

                <h2 className="text-lg md:text-xl font-bold"><MathText text={q.question} /></h2>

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
                        {opt.includes('\n') ? opt : <MathText text={opt} />}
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
                  <p className="font-semibold text-sm md:text-base"><MathText text={q.question} /></p>
                  {q.code && (
                    <pre className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                      <code>{q.code}</code>
                    </pre>
                  )}
                  {!isRight && userAns !== undefined && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">
                      Your answer ({String.fromCharCode(65 + userAns)}): <MathText text={q.options[userAns]} />
                    </p>
                  )}
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    Correct answer ({String.fromCharCode(65 + q.correctIndex)}): <MathText text={q.options[q.correctIndex]} />
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-1"><MathText text={q.explanation} /></p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

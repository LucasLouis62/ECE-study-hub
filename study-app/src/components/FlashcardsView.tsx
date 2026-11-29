import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Sparkles,
  CheckCircle2,
  Flame,
  Eye,
  Keyboard,
} from 'lucide-react';
import type { CardRating, Flashcard, FlashcardProgress, SubjectBundle } from '../types';
import { MathText } from './MathText';

interface FlashcardsViewProps {
  subject: SubjectBundle;
  initialChapterId: string;
  progress: Record<string, FlashcardProgress>;
  onRateCard: (cardId: string, rating: CardRating) => void;
  onAskAI: (prompt: string, chapterId?: string) => void;
}

type StatusFilter = 'all' | 'review' | 'unseen' | 'mastered';

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  subject,
  initialChapterId,
  progress,
  onRateCard,
  onAskAI,
}) => {
  const allCards = subject.flashcards;
  const chapters = subject.chapters;
  const [chapterFilter, setChapterFilter] = useState<string>(initialChapterId || 'all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [shuffled, setShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (initialChapterId) {
      setChapterFilter(initialChapterId);
      setCurrentIndex(0);
      setFlipped(false);
    }
  }, [initialChapterId]);

  const deck: Flashcard[] = useMemo(() => {
    let cards = allCards.filter((c) => {
      if (chapterFilter !== 'all' && c.chapterId !== chapterFilter) return false;
      const p = progress[c.id];
      if (statusFilter === 'unseen') return !p;
      if (statusFilter === 'review') return !p || p.rating === 'again' || p.rating === 'hard';
      if (statusFilter === 'mastered') return p && (p.rating === 'good' || p.rating === 'easy');
      return true;
    });

    if (shuffled) {
      cards = [...cards];
      // Deterministic Fisher-Yates seeded by shuffleSeed
      let seed = shuffleSeed + 1337;
      for (let i = cards.length - 1; i > 0; i--) {
        seed = (seed * 16807) % 2147483647;
        const j = seed % (i + 1);
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
    }
    return cards;
  }, [allCards, chapterFilter, statusFilter, progress, shuffled, shuffleSeed]);

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const currentCard = deck[safeIndex];

  const handleNext = () => {
    if (deck.length === 0) return;
    setFlipped(false);
    setCurrentIndex((i) => (i + 1) % deck.length);
  };

  const handlePrev = () => {
    if (deck.length === 0) return;
    setFlipped(false);
    setCurrentIndex((i) => (i - 1 + deck.length) % deck.length);
  };

  const handleRate = (rating: CardRating) => {
    if (!currentCard) return;
    onRateCard(currentCard.id, rating);
    setFlipped(false);
    if (deck.length > 1) {
      setCurrentIndex((i) => (i + 1) % deck.length);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        const ratings: CardRating[] = ['again', 'hard', 'good', 'easy'];
        handleRate(ratings[Number(e.key) - 1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipped, deck.length, currentCard]);

  const stats = useMemo(() => {
    const scoped = chapterFilter === 'all' ? allCards : allCards.filter((c) => c.chapterId === chapterFilter);
    let mastered = 0;
    let review = 0;
    let unseen = 0;
    for (const c of scoped) {
      const p = progress[c.id];
      if (!p) unseen++;
      else if (p.rating === 'good' || p.rating === 'easy') mastered++;
      else review++;
    }
    return { total: scoped.length, mastered, review, unseen };
  }, [allCards, chapterFilter, progress]);

  const currentProgress = currentCard ? progress[currentCard.id] : undefined;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header & Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Flashcards Studio</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {allCards.length} active-recall cards across all {chapters.length} {subject.name} modules with spaced-repetition tracking.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShuffled(true);
                setShuffleSeed((s) => s + 1);
                setCurrentIndex(0);
                setFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                shuffled
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" /> Shuffle Deck
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(e.target.value);
              setCurrentIndex(0);
              setFlipped(false);
            }}
            className="text-sm rounded-xl px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All {chapters.length} Modules ({allCards.length} cards)</option>
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Module {String(ch.number).padStart(2, '0')} — {ch.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium">
            {(
              [
                ['all', `All (${stats.total})`],
                ['review', `Needs Review (${stats.review + stats.unseen})`],
                ['unseen', `Unseen (${stats.unseen})`],
                ['mastered', `Mastered (${stats.mastered})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatusFilter(key);
                  setCurrentIndex(0);
                  setFlipped(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                  statusFilter === key
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mastery Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> {stats.mastered} / {stats.total} mastered (
              {stats.total ? Math.round((stats.mastered / stats.total) * 100) : 0}%)
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <Flame className="w-3.5 h-3.5" /> {stats.review} hard/again · {stats.unseen} unseen
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            <div
              className="bg-emerald-500 transition-all duration-500"
              style={{ width: `${stats.total ? (stats.mastered / stats.total) * 100 : 0}%` }}
            />
            <div
              className="bg-amber-400 transition-all duration-500"
              style={{ width: `${stats.total ? (stats.review / stats.total) * 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card Stage */}
      {currentCard ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>
              Card <strong className="text-slate-900 dark:text-slate-100">{safeIndex + 1}</strong> of{' '}
              <strong>{deck.length}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" /> Space to flip · ←/→ navigate · 1–4 rate
            </span>
          </div>

          {/* 3D Flip Card */}
          <div
            className="perspective-1000 cursor-pointer select-none"
            onClick={() => setFlipped((f) => !f)}
          >
            <div
              className={`relative w-full min-h-[340px] md:min-h-[370px] transition-transform duration-500 transform-style-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front Face */}
              <div className="absolute inset-0 backface-hidden bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/70 rounded-3xl p-8 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      Module {String(currentCard.chapterNumber).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {currentCard.topic}
                    </span>
                  </div>
                  {currentProgress && (
                    <span className="text-[11px] uppercase font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                      Last: {currentProgress.rating}
                    </span>
                  )}
                </div>

                <div className="my-auto py-6 text-center">
                  <p className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-3">
                    Question
                  </p>
                  <h2 className="text-xl md:text-2xl font-bold leading-snug text-slate-900 dark:text-slate-100 max-w-2xl mx-auto">
                    <MathText text={currentCard.front} />
                  </h2>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  <Eye className="w-4 h-4" /> Click card or press Space to reveal answer
                </div>
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-slate-900 to-indigo-950 text-white border-2 border-indigo-500/50 rounded-3xl p-8 flex flex-col justify-between shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-white/15 text-indigo-200">
                    Answer · Module {String(currentCard.chapterNumber).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAskAI(
                        `Explain this flashcard concept in more detail with a concrete example:\nQuestion: ${currentCard.front}\nAnswer: ${currentCard.back}`,
                        currentCard.chapterId
                      );
                    }}
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-100 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Explain deeper with AI
                  </button>
                </div>

                <div className="my-auto py-4 overflow-y-auto max-h-56 space-y-3">
                  <div className="text-sm md:text-base leading-relaxed whitespace-pre-line text-slate-100">
                    <MathText text={currentCard.back} />
                  </div>
                  {currentCard.tip && (
                    <div className="p-3 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-200 text-xs leading-relaxed">
                      <strong>Exam Tip:</strong> <MathText text={currentCard.tip} />
                    </div>
                  )}
                </div>

                <div className="text-center text-xs text-indigo-300/80">
                  Rate how well you knew this below (keys 1–4)
                </div>
              </div>
            </div>
          </div>

          {/* Controls & Spaced Repetition Rating */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Flip
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition cursor-pointer"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 w-full sm:w-auto">
              {(
                [
                  ['again', '1 · Again', 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30'],
                  ['hard', '2 · Hard', 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30'],
                  ['good', '3 · Good', 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'],
                  ['easy', '4 · Easy', 'bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border-sky-500/30'],
                ] as const
              ).map(([rating, label, cls]) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleRate(rating)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${cls}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-lg font-bold">No cards in this filter!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You have cleared every card in this filter. Switch back to "All" or pick another module.
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition cursor-pointer"
          >
            Show All Cards
          </button>
        </div>
      )}
    </div>
  );
};

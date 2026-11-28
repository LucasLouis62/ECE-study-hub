import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, FileText, Layers, Search, Target, X } from 'lucide-react';
import type { ActiveTab, CourseFile, SubjectBundle } from '../types';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  subject: SubjectBundle;
  files: CourseFile[];
  onNavigate: (tab: ActiveTab, chapterId?: string, fileId?: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  subject,
  files,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { files: [], summaries: [], cards: [], mcqs: [] };

    return {
      files: files
        .filter(
          (f) =>
            f.title.toLowerCase().includes(q) ||
            f.chapterTitle.toLowerCase().includes(q) ||
            f.content.toLowerCase().includes(q)
        )
        .slice(0, 5),
      summaries: subject.summariesEn
        .filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.tldr.toLowerCase().includes(q) ||
            s.keyTakeaways.some((t) => t.toLowerCase().includes(q)) ||
            s.examTraps.some((t) => t.toLowerCase().includes(q))
        )
        .slice(0, 4),
      cards: subject.flashcards
        .filter(
          (c) =>
            c.front.toLowerCase().includes(q) ||
            c.back.toLowerCase().includes(q) ||
            c.topic.toLowerCase().includes(q)
        )
        .slice(0, 4),
      mcqs: subject.mcqs
        .filter(
          (m) =>
            m.question.toLowerCase().includes(q) ||
            m.explanation.toLowerCase().includes(q) ||
            m.topic.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [query, files, subject]);

  if (!open) return null;

  const totalMatches =
    results.files.length + results.summaries.length + results.cards.length + results.mcqs.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${subject.name} courses, labs, resumes, flashcards, MCQs...`}
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {!query.trim() ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Type any {subject.name} keyword to search across {files.length} markdown files,{' '}
              {subject.summariesEn.length} resumes, {subject.flashcards.length} flashcards, and{' '}
              {subject.mcqs.length} MCQs.
            </div>
          ) : totalMatches === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No results found for "{query}".
            </div>
          ) : (
            <>
              {results.files.length > 0 && (
                <div>
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Markdown Files
                  </div>
                  {results.files.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        onNavigate('reader', f.chapterId, f.id);
                        onClose();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center gap-2.5 text-sm cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{f.title}</div>
                        <div className="text-xs text-slate-400 truncate">
                          Module {String(f.chapterNumber).padStart(2, '0')} · {f.relativePath}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.summaries.length > 0 && (
                <div>
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Course Resumes
                  </div>
                  {results.summaries.map((s) => (
                    <button
                      key={s.chapterId}
                      type="button"
                      onClick={() => {
                        onNavigate('summaries', s.chapterId);
                        onClose();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center gap-2.5 text-sm cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">
                          Module {String(s.chapterNumber).padStart(2, '0')} — {s.title}
                        </div>
                        <div className="text-xs text-slate-400 truncate">{s.tldr}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.cards.length > 0 && (
                <div>
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Flashcards
                  </div>
                  {results.cards.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onNavigate('flashcards', c.chapterId);
                        onClose();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center gap-2.5 text-sm cursor-pointer"
                    >
                      <Layers className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{c.front}</div>
                        <div className="text-xs text-slate-400">
                          Module {String(c.chapterNumber).padStart(2, '0')} · {c.topic}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.mcqs.length > 0 && (
                <div>
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    MCQ Questions
                  </div>
                  {results.mcqs.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onNavigate('mcq', m.chapterId);
                        onClose();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex items-center gap-2.5 text-sm cursor-pointer"
                    >
                      <Target className="w-4 h-4 text-violet-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{m.question}</div>
                        <div className="text-xs text-slate-400">
                          Module {String(m.chapterNumber).padStart(2, '0')} · {m.topic}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

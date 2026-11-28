import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FileCode2,
  FileText,
  FlaskConical,
  HelpCircle,
  Languages,
  List,
  PenLine,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { CourseFile, SubjectBundle } from '../types';
import { extractMarkdownHeadings } from '../data/coursesFr';
import { MarkdownRenderer } from './MarkdownRenderer';

interface MarkdownReaderViewProps {
  subject: SubjectBundle;
  files: CourseFile[];
  selectedFileId: string;
  onSelectFile: (fileId: string) => void;
  readFiles: string[];
  onToggleRead: (fileId: string) => void;
  chapterNotes: Record<string, string>;
  onSaveNote: (chapterId: string, text: string) => void;
  onAskAI: (prompt: string, chapterId?: string) => void;
  onGoToChapterStudy: (tab: 'summaries' | 'flashcards' | 'mcq', chapterId: string) => void;
  frenchMode: boolean;
  onToggleFrench: () => void;
}

export const MarkdownReaderView: React.FC<MarkdownReaderViewProps> = ({
  subject,
  files,
  selectedFileId,
  onSelectFile,
  readFiles,
  onToggleRead,
  chapterNotes,
  onSaveNote,
  onAskAI,
  onGoToChapterStudy,
  frenchMode,
  onToggleFrench,
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'course' | 'lab'>('all');
  const [showNotes, setShowNotes] = useState(false);
  const [customMd, setCustomMd] = useState<{ name: string; content: string } | null>(null);
  const [sandboxMode, setSandboxMode] = useState(false);
  const [sandboxText, setSandboxText] = useState(
    `# Live Markdown Compiler\n\nPaste or drop any \`.md\` file here to compile and read it with **GFM tables**, **syntax highlighting**, and **clean typography**.\n\n## Quick Test\n\n\`\`\`sql\nSELECT product, sum(quantity) AS total\nFROM lakehouse.silver.orders\nGROUP BY product\nORDER BY total DESC;\n\`\`\`\n\n| Layer | Role | Format |\n| --- | --- | --- |\n| Bronze | Raw ingestion | CSV / JSON |\n| Silver | Cleaned & conformed | Parquet / Iceberg |\n| Gold | Business KPIs & Star Schema | Iceberg |\n`
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedFile = useMemo(
    () => files.find((f) => f.id === selectedFileId) || files[0],
    [files, selectedFileId]
  );

  const translatedCourse = selectedFile ? subject.coursesFr[selectedFile.id] : undefined;
  const showingFrench = Boolean(frenchMode && translatedCourse);

  const renderedContent = useMemo(() => {
    if (!selectedFile) return '';
    return showingFrench && translatedCourse ? translatedCourse.content : selectedFile.content;
  }, [selectedFile, showingFrench, translatedCourse]);

  const renderedHeadings = useMemo(() => {
    if (!selectedFile) return [];
    if (showingFrench && translatedCourse) {
      return extractMarkdownHeadings(translatedCourse.content);
    }
    return selectedFile.headings;
  }, [selectedFile, showingFrench, translatedCourse]);

  const groupedFiles = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const groups = new Map<string, { chapterNumber: number; chapterTitle: string; files: CourseFile[] }>();

    for (const file of files) {
      if (kindFilter === 'course' && file.kind !== 'course' && file.kind !== 'syllabus') continue;
      if (kindFilter === 'lab' && file.kind !== 'lab' && file.kind !== 'help') continue;
      if (
        q &&
        !file.title.toLowerCase().includes(q) &&
        !file.chapterTitle.toLowerCase().includes(q) &&
        !file.fileName.toLowerCase().includes(q)
      ) {
        continue;
      }

      const existing = groups.get(file.chapterId);
      if (existing) {
        existing.files.push(file);
      } else {
        groups.set(file.chapterId, {
          chapterNumber: file.chapterNumber,
          chapterTitle: file.chapterTitle,
          files: [file],
        });
      }
    }
    return Array.from(groups.entries()).sort((a, b) => a[1].chapterNumber - b[1].chapterNumber);
  }, [files, filterQuery, kindFilter]);

  const handleUploadMd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setCustomMd({ name: file.name, content });
      setSandboxMode(false);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const isRead = selectedFile ? readFiles.includes(selectedFile.id) : false;

  const getKindIcon = (kind: CourseFile['kind']) => {
    if (kind === 'lab') return <FlaskConical className="w-3.5 h-3.5 text-emerald-500 shrink-0" />;
    if (kind === 'help') return <HelpCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />;
    return <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-[calc(100vh-5.5rem)]">
      {/* Left: File Explorer */}
      <aside className="w-full lg:w-72 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col overflow-hidden">
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {frenchMode ? `Cours & Labs (${files.length})` : `Course & Lab Files (${files.length})`}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Open any local .md file"
                className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition cursor-pointer"
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setSandboxMode((v) => !v);
                  setCustomMd(null);
                }}
                title="Live Markdown Compiler Sandbox"
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  sandboxMode
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50'
                }`}
              >
                <FileCode2 className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.markdown,.txt"
                className="hidden"
                onChange={handleUploadMd}
              />
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder={frenchMode ? 'Filtrer modules ou labs...' : 'Filter modules or labs...'}
              className="w-full pl-8 pr-3 py-1.5 text-sm rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs font-medium">
            {(['all', 'course', 'lab'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={`py-1 rounded-md capitalize transition cursor-pointer ${
                  kindFilter === k
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {k === 'all' ? (frenchMode ? 'Tous' : 'All') : k === 'course' ? (frenchMode ? 'Cours' : 'Courses') : 'Labs'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-3">
          {customMd && (
            <button
              type="button"
              onClick={() => setSandboxMode(false)}
              className="w-full text-left px-2.5 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-medium text-amber-800 dark:text-amber-200 flex items-center gap-2"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Custom: {customMd.name}</span>
            </button>
          )}

          {groupedFiles.map(([chapterId, group]) => (
            <div key={chapterId}>
              <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[10px]">
                  {String(group.chapterNumber).padStart(2, '0')}
                </span>
                <span className="truncate">{group.chapterTitle}</span>
              </div>
              <div className="mt-0.5 space-y-0.5">
                {group.files.map((file) => {
                  const active = !sandboxMode && !customMd && selectedFile?.id === file.id;
                  const done = readFiles.includes(file.id);
                  const hasFr = Boolean(subject.coursesFr[file.id]);
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => {
                        setSandboxMode(false);
                        setCustomMd(null);
                        onSelectFile(file.id);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center gap-2 transition cursor-pointer ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {getKindIcon(file.kind)}
                      <span className="flex-1 truncate">
                        {file.kind === 'course'
                          ? frenchMode
                            ? 'Cours (FR)'
                            : 'Course Notes'
                          : file.kind === 'syllabus'
                            ? 'Syllabus'
                            : file.fileName.replace(/\.md$/i, '')}
                      </span>
                      {frenchMode && hasFr && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
                          FR
                        </span>
                      )}
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Center: Markdown Compiler & Reader */}
      <div className="flex-1 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col overflow-hidden">
        {sandboxMode ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/40">
              <div className="flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-indigo-500" />
                <span className="font-semibold text-sm">Live Markdown Compiler Sandbox</span>
              </div>
              <button
                type="button"
                onClick={() => setSandboxMode(false)}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                Back to Course Files
              </button>
            </div>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
              <textarea
                value={sandboxText}
                onChange={(e) => setSandboxText(e.target.value)}
                className="w-full h-full p-5 font-mono text-sm bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none resize-none"
                placeholder="Write or paste Markdown here..."
              />
              <div className="h-full overflow-y-auto p-6">
                <MarkdownRenderer content={sandboxText} />
              </div>
            </div>
          </div>
        ) : customMd ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase font-semibold text-amber-600 dark:text-amber-400">
                  Compiled Local Markdown
                </span>
                <h1 className="text-lg font-bold">{customMd.name}</h1>
              </div>
              <button
                type="button"
                onClick={() => setCustomMd(null)}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                Close File
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8">
              <MarkdownRenderer content={customMd.content} />
            </div>
          </div>
        ) : selectedFile ? (
          <>
            {/* Top Bar */}
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/30">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                  <span className="font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold">
                    Module {String(selectedFile.chapterNumber).padStart(2, '0')}
                  </span>
                  <span>{selectedFile.relativePath}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {selectedFile.readingTimeMin} min
                  </span>
                  {selectedFile.duration && (
                    <>
                      <span>·</span>
                      <span>{selectedFile.duration}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* French ON/OFF Toggle */}
                <button
                  type="button"
                  onClick={onToggleFrench}
                  role="switch"
                  aria-checked={frenchMode}
                  title="Activer / désactiver la traduction française des cours et résumés"
                  className={`inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg border font-semibold transition cursor-pointer ${
                    frenchMode
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>FR : {frenchMode ? 'ON' : 'OFF'}</span>
                </button>

                {selectedFile.sourcePdfUrl && (
                  <a
                    href={selectedFile.sourcePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 font-semibold transition"
                    title="Open original source PDF in a new tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Original PDF
                  </a>
                )}

                {selectedFile.chapterNumber >= 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => onGoToChapterStudy('summaries', selectedFile.chapterId)}
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      {frenchMode ? 'Résumé' : 'Resume'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onGoToChapterStudy('flashcards', selectedFile.chapterId)}
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      Flashcards
                    </button>
                    <button
                      type="button"
                      onClick={() => onGoToChapterStudy('mcq', selectedFile.chapterId)}
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      MCQ
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShowNotes((v) => !v)}
                  className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
                    showNotes
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <PenLine className="w-3.5 h-3.5" /> Notes
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onAskAI(
                      frenchMode
                        ? `Résume en français les notions clés d'examen et pièges possibles du Module ${selectedFile.chapterNumber} (${selectedFile.title}).`
                        : `Summarize the key exam concepts and possible trick questions from Module ${selectedFile.chapterNumber} (${selectedFile.title}).`,
                      selectedFile.chapterId
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Ask AI
                </button>

                <button
                  type="button"
                  onClick={() => onToggleRead(selectedFile.id)}
                  className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                    isRead
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {isRead ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                  {isRead ? (frenchMode ? 'Lu' : 'Read') : frenchMode ? 'Marquer lu' : 'Mark Read'}
                </button>
              </div>
            </div>

            {/* Banner if FR is ON and viewing a Lab file */}
            {frenchMode && !translatedCourse && (
              <div className="px-6 py-2.5 bg-blue-50/80 dark:bg-blue-950/30 border-b border-blue-200/70 dark:border-blue-900/50 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-800 dark:text-blue-200">
                <span>
                  Ce fichier est un <strong>Lab</strong> (conservé en anglais original pour les commandes). Les <strong>11 cours, le syllabus et tous les résumés</strong> sont disponibles en français statique.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onAskAI(
                      `Explique-moi en français les objectifs et commandes principales du lab "${selectedFile.title}" (Module ${selectedFile.chapterNumber}).`,
                      selectedFile.chapterId
                    )
                  }
                  className="font-semibold underline hover:text-blue-600 dark:hover:text-blue-300 cursor-pointer"
                >
                  Expliquer ce lab en FR avec AI Tutor
                </button>
              </div>
            )}

            {showNotes && (
              <div className="px-6 py-3 bg-amber-50/70 dark:bg-amber-950/25 border-b border-amber-200/70 dark:border-amber-800/40">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    {frenchMode ? 'Notes personnelles' : 'Personal Study Notes'} — {selectedFile.chapterTitle}
                  </span>
                </div>
                <textarea
                  value={chapterNotes[selectedFile.chapterId] || ''}
                  onChange={(e) => onSaveNote(selectedFile.chapterId, e.target.value)}
                  rows={3}
                  placeholder={
                    frenchMode
                      ? 'Notez vos formules, questions ou rappels pour ce module...'
                      : 'Jot down formulas, doubts, or reminders for this chapter...'
                  }
                  className="w-full text-sm rounded-lg p-2.5 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8">
              <MarkdownRenderer content={renderedContent} />
            </div>
          </>
        ) : null}
      </div>

      {/* Right: Sticky Table of Contents */}
      {!sandboxMode && !customMd && selectedFile && renderedHeadings.length > 1 && (
        <aside className="hidden xl:flex w-60 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <List className="w-3.5 h-3.5" /> {frenchMode ? 'Sommaire' : 'On This Page'}
          </div>
          <nav className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
            {renderedHeadings.map((h, i) => (
              <a
                key={`${h.id}-${i}`}
                href={`#${h.id}`}
                className={`block py-1 rounded hover:text-indigo-600 dark:hover:text-indigo-400 transition truncate ${
                  h.level === 1
                    ? 'font-semibold text-slate-900 dark:text-slate-100'
                    : h.level === 2
                      ? 'pl-2 text-slate-600 dark:text-slate-400'
                      : 'pl-5 text-slate-500 dark:text-slate-500'
                }`}
                title={h.text}
              >
                {h.text}
              </a>
            ))}
          </nav>
        </aside>
      )}
    </div>
  );
};

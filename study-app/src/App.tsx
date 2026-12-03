import React, { useEffect, useMemo, useState } from 'react';
import { courseFiles } from 'virtual:course-files';
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  Compass,
  FileText,
  GraduationCap,
  Languages,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  Target,
  X,
} from 'lucide-react';
import type { ActiveTab, CardRating, ChatMessage, ExamRecord, StudyProgressState } from './types';
import {
  loadAISettings,
  loadFrenchMode,
  loadProgress,
  loadTheme,
  saveAISettings,
  saveFrenchMode,
  saveProgress,
  saveTheme,
  type AISettings,
} from './utils/storage';
import { ACTIVE_SUBJECTS } from './data/subjects';
import {
  deleteCustomCourse,
  exportCoursePackToFile,
  hydrateCustomCourseFiles,
  loadAllCustomCourses,
  type CustomCourseRecord,
} from './utils/customCoursesDb';
import { SubjectsPortalView } from './components/SubjectsPortalView';
import { AddCourseModal } from './components/AddCourseModal';
import { DashboardView } from './components/DashboardView';
import { MarkdownReaderView } from './components/MarkdownReaderView';
import { SummariesView } from './components/SummariesView';
import { FlashcardsView } from './components/FlashcardsView';
import { MCQView } from './components/MCQView';
import { CheatSheetView } from './components/CheatSheetView';
import { BigDataExamFocusView } from './components/BigDataExamFocusView';
import { AITutorView } from './components/AITutorView';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { PomodoroTimer } from './components/PomodoroTimer';

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onlySubjectId?: string;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'exam-focus', label: 'Focus for Exam', icon: Compass, onlySubjectId: 'big-data' },
  { id: 'reader', label: 'Courses & Labs', icon: BookOpen },
  { id: 'summaries', label: 'Resumes', icon: FileText },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'mcq', label: 'MCQ & Exam', icon: Target },
  { id: 'cheatsheet', label: 'Cheat Sheet', icon: ClipboardList },
  { id: 'tutor', label: 'AI Tutor', icon: Sparkles },
];

export default function App() {
  // null => Main 7-Subject Selection Page
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedFileId, setSelectedFileId] = useState<string>('');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [flashcardChapterId, setFlashcardChapterId] = useState<string>('all');
  const [mcqChapterId, setMcqChapterId] = useState<string>('all');

  const [progress, setProgress] = useState<StudyProgressState>(() => loadProgress());
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());
  const [frenchMode, setFrenchMode] = useState<boolean>(() => loadFrenchMode());
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [addCourseOpen, setAddCourseOpen] = useState(false);

  // User-uploaded custom courses stored in IndexedDB
  const [customRecords, setCustomRecords] = useState<CustomCourseRecord[]>([]);

  // AI Tutor state (chat history per subject!)
  const [aiSettings, setAiSettings] = useState<AISettings>(() => loadAISettings());
  const [serverKeyConfigured, setServerKeyConfigured] = useState(false);
  const [chatsBySubject, setChatsBySubject] = useState<Record<string, ChatMessage[]>>({});
  const [pendingPrompt, setPendingPrompt] = useState<{ text: string; chapterId?: string } | null>(null);

  useEffect(() => {
    void loadAllCustomCourses().then((records) => setCustomRecords(records));
  }, []);

  const allSubjects = useMemo(
    () => [...ACTIVE_SUBJECTS, ...customRecords.map((r) => r.subject)],
    [customRecords]
  );

  const allCourseFiles = useMemo(() => {
    const customFiles = customRecords.flatMap((r) => hydrateCustomCourseFiles(r));
    return [...courseFiles, ...customFiles];
  }, [customRecords]);

  const activeSubject = useMemo(
    () => (activeSubjectId ? allSubjects.find((s) => s.id === activeSubjectId) ?? null : null),
    [activeSubjectId, allSubjects]
  );

  const subjectFiles = useMemo(() => {
    if (!activeSubjectId) return [];
    return allCourseFiles.filter((f) => f.subjectId === activeSubjectId);
  }, [activeSubjectId, allCourseFiles]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveFrenchMode(frenchMode);
  }, [frenchMode]);

  useEffect(() => {
    fetch('/api/gemini/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { serverKeyConfigured?: boolean } | null) => {
        if (d?.serverKeyConfigured) setServerKeyConfigured(true);
      })
      .catch(() => {});
  }, []);

  // Global Ctrl+K shortcut when inside a subject
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && activeSubject) {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSubject]);

  const handleOpenSubject = (subjectId: string) => {
    const subj = allSubjects.find((s) => s.id === subjectId);
    if (!subj || subj.status !== 'active') return;
    const files = allCourseFiles.filter((f) => f.subjectId === subjectId);
    const defaultFile = files.find((f) => f.chapterNumber === 1 && f.kind === 'course') || files[0];
    setActiveSubjectId(subjectId);
    setActiveTab('dashboard');
    setSelectedFileId(defaultFile?.id || '');
    setSelectedChapterId(subj.chapters[0]?.id || '');
    setFlashcardChapterId('all');
    setMcqChapterId('all');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCourseCreated = (record: CustomCourseRecord) => {
    setCustomRecords((prev) => [...prev.filter((r) => r.id !== record.id), record]);
    const hydrated = hydrateCustomCourseFiles(record);
    setActiveSubjectId(record.id);
    setActiveTab('dashboard');
    setSelectedFileId(hydrated[0]?.id || '');
    setSelectedChapterId(record.subject.chapters[0]?.id || '');
    setFlashcardChapterId('all');
    setMcqChapterId('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCustomCourse = async (subjectId: string) => {
    await deleteCustomCourse(subjectId);
    setCustomRecords((prev) => prev.filter((r) => r.id !== subjectId));
    if (activeSubjectId === subjectId) {
      setActiveSubjectId(null);
    }
  };

  const handleExportCustomCourse = (subjectId: string) => {
    const rec = customRecords.find((r) => r.id === subjectId);
    if (rec) exportCoursePackToFile(rec);
  };

  const handleNavigate = (tab: ActiveTab, chapterId?: string, fileId?: string) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    if (chapterId) {
      setSelectedChapterId(chapterId);
      if (tab === 'flashcards') setFlashcardChapterId(chapterId);
      if (tab === 'mcq') setMcqChapterId(chapterId);
      if (tab === 'reader' && !fileId) {
        const match =
          subjectFiles.find((f) => f.chapterId === chapterId && f.kind === 'course') ||
          subjectFiles.find((f) => f.chapterId === chapterId);
        if (match) setSelectedFileId(match.id);
      }
    } else {
      if (tab === 'flashcards') setFlashcardChapterId('all');
      if (tab === 'mcq') setMcqChapterId('all');
    }
    if (fileId) {
      setSelectedFileId(fileId);
    }
  };

  const handleToggleRead = (fileId: string) => {
    setProgress((prev) => {
      const exists = prev.readFiles.includes(fileId);
      return {
        ...prev,
        readFiles: exists
          ? prev.readFiles.filter((id) => id !== fileId)
          : [...prev.readFiles, fileId],
      };
    });
  };

  const handleSaveNote = (chapterId: string, text: string) => {
    setProgress((prev) => ({
      ...prev,
      chapterNotes: { ...prev.chapterNotes, [chapterId]: text },
    }));
  };

  const handleRateCard = (cardId: string, rating: CardRating) => {
    setProgress((prev) => {
      const current = prev.flashcards[cardId];
      return {
        ...prev,
        flashcards: {
          ...prev.flashcards,
          [cardId]: {
            rating,
            reviews: (current?.reviews ?? 0) + 1,
            lastReviewed: Date.now(),
          },
        },
      };
    });
  };

  const handleRecordMCQ = (questionId: string, selectedIndex: number, correct: boolean) => {
    setProgress((prev) => ({
      ...prev,
      mcqHistory: {
        ...prev.mcqHistory,
        [questionId]: { selectedIndex, correct, timestamp: Date.now() },
      },
    }));
  };

  const handleSaveExam = (record: ExamRecord) => {
    setProgress((prev) => ({
      ...prev,
      examRecords: [record, ...prev.examRecords].slice(0, 30),
    }));
  };

  const handleAskAI = (prompt: string, chapterId?: string) => {
    setPendingPrompt({ text: prompt, chapterId });
    setActiveTab('tutor');
  };

  const handleSaveAISettings = (next: AISettings) => {
    setAiSettings(next);
    saveAISettings(next);
  };

  const currentMessages = activeSubjectId ? chatsBySubject[activeSubjectId] || [] : [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Executive Two-Tier Architectural Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/92 backdrop-blur-md no-print">
        {/* Tier 1: Identity, Subject Breadcrumb & Right Utilities */}
        <div className="max-w-[1440px] mx-auto h-12 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {activeSubject && (
              <button
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="md:hidden h-8 w-8 inline-flex items-center justify-center rounded-xs border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setActiveSubjectId(null);
                setMobileNavOpen(false);
              }}
              className="flex items-center gap-2.5 cursor-pointer shrink-0 group"
              title="Back to All 5 Subjects"
            >
              <div className="w-8 h-8 rounded-xs bg-slate-900 dark:bg-indigo-600 text-white flex items-center justify-center border border-slate-700/60 dark:border-indigo-400/40 shrink-0">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="text-left leading-tight">
                <div className="font-bold text-sm tracking-tight uppercase whitespace-nowrap">
                  ECE Study Hub
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {activeSubject ? activeSubject.shortName : `${allSubjects.length} Exam Subjects`}
                </div>
              </div>
            </button>

            {activeSubject && (
              <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-300/80 dark:border-slate-800 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveSubjectId(null)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xs text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Subjects
                </button>
                <span className="text-slate-400 dark:text-slate-600 text-xs select-none">/</span>
                <select
                  value={activeSubject.id}
                  onChange={(e) => handleOpenSubject(e.target.value)}
                  className="h-8 text-xs font-semibold px-2.5 rounded-xs bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer max-w-[210px] truncate"
                >
                  {allSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.isCustom ? `★ ${s.name}` : s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Right Utilities — Uniform 32px (h-8) Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFrenchMode((f) => !f)}
              role="switch"
              aria-checked={frenchMode}
              title="Activer / désactiver la traduction française des cours et résumés"
              className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xs text-xs font-mono font-bold border transition cursor-pointer shrink-0 ${
                frenchMode
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-500'
                  : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>FR {frenchMode ? 'ON' : 'OFF'}</span>
            </button>

            {activeSubject && (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2 h-8 px-2.5 rounded-xs bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden lg:inline font-medium">Search</span>
                <kbd className="hidden lg:inline text-[10px] font-mono px-1.5 py-0.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 leading-none">
                  Ctrl K
                </kbd>
              </button>
            )}

            <PomodoroTimer />

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title="Toggle Dark/Light Theme"
              className="h-8 w-8 inline-flex items-center justify-center rounded-xs bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </div>

        {/* Tier 2: Full-Width Subject Navigation Strip (Desktop / Tablet) */}
        {activeSubject && (
          <div className="hidden md:block border-t border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70">
            <nav className="max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
              {NAV_ITEMS.filter(
                (item) => !item.onlySubjectId || item.onlySubjectId === activeSubject.id
              ).map((item) => {
                const active = activeTab === item.id;
                const isExamFocus = item.id === 'exam-focus';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative h-10 px-3.5 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition cursor-pointer border-b-2 ${
                      active
                        ? isExamFocus
                          ? 'border-amber-500 text-amber-700 dark:text-amber-300 bg-amber-500/10'
                          : 'border-slate-900 dark:border-indigo-400 text-slate-950 dark:text-white bg-white/80 dark:bg-slate-800/60'
                        : isExamFocus
                          ? 'border-transparent text-amber-700 dark:text-amber-400 hover:bg-amber-500/10'
                          : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Mobile Nav Drawer */}
      {activeSubject && mobileNavOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2 no-print">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setActiveSubjectId(null);
                setMobileNavOpen(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All {allSubjects.length} Subjects
            </button>
            <select
              value={activeSubject.id}
              onChange={(e) => handleOpenSubject(e.target.value)}
              className="text-xs font-semibold px-2 py-1 rounded-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {allSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.isCustom ? `★ ${s.name}` : s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.filter(
              (item) => !item.onlySubjectId || item.onlySubjectId === activeSubject.id
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`px-3 py-2 rounded-xs text-xs font-semibold flex items-center gap-2 cursor-pointer border ${
                  activeTab === item.id
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-500'
                    : item.id === 'exam-focus'
                      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5">
        {!activeSubject ? (
          <SubjectsPortalView
            subjects={allSubjects}
            allFiles={allCourseFiles}
            progress={progress}
            frenchMode={frenchMode}
            onUpdateExamDate={(examDate) => setProgress((p) => ({ ...p, examDate }))}
            onSelectSubject={handleOpenSubject}
            onOpenAddCourse={() => setAddCourseOpen(true)}
            onDeleteCustomCourse={(id) => void handleDeleteCustomCourse(id)}
            onExportCustomCourse={handleExportCustomCourse}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                subject={activeSubject}
                files={subjectFiles}
                progress={progress}
                frenchMode={frenchMode}
                onUpdateExamDate={(examDate) => setProgress((p) => ({ ...p, examDate }))}
                onNavigate={handleNavigate}
              />
            )}

            {activeTab === 'reader' && (
              <MarkdownReaderView
                subject={activeSubject}
                files={subjectFiles}
                selectedFileId={selectedFileId}
                onSelectFile={setSelectedFileId}
                readFiles={progress.readFiles}
                onToggleRead={handleToggleRead}
                chapterNotes={progress.chapterNotes}
                onSaveNote={handleSaveNote}
                onAskAI={handleAskAI}
                onGoToChapterStudy={(tab, chapterId) => handleNavigate(tab, chapterId)}
                frenchMode={frenchMode}
                onToggleFrench={() => setFrenchMode((f) => !f)}
              />
            )}

            {activeTab === 'summaries' && (
              <SummariesView
                subject={activeSubject}
                selectedChapterId={selectedChapterId}
                onSelectChapter={setSelectedChapterId}
                onOpenReader={(chapterId) => handleNavigate('reader', chapterId)}
                onStartFlashcards={(chapterId) => handleNavigate('flashcards', chapterId)}
                onStartMCQ={(chapterId) => handleNavigate('mcq', chapterId)}
                onAskAI={handleAskAI}
                frenchMode={frenchMode}
                onToggleFrench={() => setFrenchMode((f) => !f)}
              />
            )}

            {activeTab === 'flashcards' && (
              <FlashcardsView
                subject={activeSubject}
                initialChapterId={flashcardChapterId}
                progress={progress.flashcards}
                onRateCard={handleRateCard}
                onAskAI={handleAskAI}
              />
            )}

            {activeTab === 'mcq' && (
              <MCQView
                subject={activeSubject}
                initialChapterId={mcqChapterId}
                history={progress.mcqHistory}
                examRecords={progress.examRecords}
                onRecordAnswer={handleRecordMCQ}
                onSaveExam={handleSaveExam}
                onAskAI={handleAskAI}
              />
            )}

            {activeTab === 'cheatsheet' && <CheatSheetView subject={activeSubject} />}

            {activeTab === 'exam-focus' && activeSubject.id === 'big-data' && (
              <BigDataExamFocusView
                onStartMCQ={() => handleNavigate('mcq')}
                onAskAI={(prompt) => handleAskAI(prompt)}
              />
            )}

            {activeTab === 'tutor' && (
              <AITutorView
                subject={activeSubject}
                files={subjectFiles}
                messages={currentMessages}
                onMessagesChange={(next) =>
                  setChatsBySubject((prev) => ({ ...prev, [activeSubject.id]: next }))
                }
                aiSettings={aiSettings}
                onSaveAISettings={handleSaveAISettings}
                serverKeyConfigured={serverKeyConfigured}
                pendingPrompt={pendingPrompt}
                onClearPendingPrompt={() => setPendingPrompt(null)}
                onOpenFile={(fileId) => handleNavigate('reader', undefined, fileId)}
              />
            )}
          </>
        )}
      </main>

      {activeSubject && (
        <GlobalSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          subject={activeSubject}
          files={subjectFiles}
          onNavigate={handleNavigate}
        />
      )}

      <AddCourseModal
        open={addCourseOpen}
        onClose={() => setAddCourseOpen(false)}
        frenchMode={frenchMode}
        onCourseCreated={handleCourseCreated}
      />
    </div>
  );
}

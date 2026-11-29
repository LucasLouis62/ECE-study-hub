import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Database,
  ExternalLink,
  FileJson,
  FileUp,
  Layers,
  Sparkles,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import type { SubjectBundle } from '../types';
import {
  CHATBOT_LIST,
  buildChatbotPrompt,
  buildRepairPrompt,
  type ChatbotId,
} from '../utils/aiCoursePrompts';
import {
  importCourseFromJsonFiles,
  importCourseFromRawJsonStrings,
  type ImportedCoursePreview,
} from '../utils/aiCourseImporter';
import { saveCustomCourse, type CustomCourseRecord } from '../utils/customCoursesDb';

interface AddCourseModalProps {
  open: boolean;
  onClose: () => void;
  frenchMode: boolean;
  onCourseCreated: (record: CustomCourseRecord) => void;
}

const ACCENT_PRESETS = [
  { label: 'Indigo', value: 'from-indigo-500 to-violet-600' },
  { label: 'Emerald', value: 'from-emerald-500 to-teal-600' },
  { label: 'Amber', value: 'from-amber-500 to-orange-600' },
  { label: 'Cyan', value: 'from-cyan-500 to-blue-600' },
  { label: 'Rose', value: 'from-rose-500 to-pink-600' },
  { label: 'Slate', value: 'from-slate-600 to-slate-800' },
];

const ICON_OPTIONS: { id: SubjectBundle['icon']; label: string }[] = [
  { id: 'brain', label: 'AI / Theory' },
  { id: 'database', label: 'Data / DB' },
  { id: 'cpu', label: 'Systems' },
  { id: 'barchart', label: 'Analytics' },
  { id: 'cloud', label: 'Cloud / Web' },
  { id: 'shield', label: 'Security' },
  { id: 'network', label: 'Networks' },
];

type WizardStep = 'prompt' | 'import';

export const AddCourseModal: React.FC<AddCourseModalProps> = ({
  open,
  onClose,
  frenchMode,
  onCourseCreated,
}) => {
  const [step, setStep] = useState<WizardStep>('prompt');

  // Step 1: Prompt Builder State
  const [chatbot, setChatbot] = useState<ChatbotId>('claude');
  const [subjectName, setSubjectName] = useState('');
  const [language, setLanguage] = useState<'en-fr' | 'en' | 'fr'>('en-fr');
  const [difficulty, setDifficulty] = useState<'hard' | 'standard'>('hard');
  const [extraInstructions, setExtraInstructions] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Step 2: Import State
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [pastedJson, setPastedJson] = useState('');
  const [preview, setPreview] = useState<ImportedCoursePreview | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [accent, setAccent] = useState(ACCENT_PRESETS[0].value);
  const [icon, setIcon] = useState<SubjectBundle['icon']>('brain');
  const [error, setError] = useState<string | null>(null);
  const [copiedRepair, setCopiedRepair] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setError(null);
      setCopiedPrompt(false);
      setCopiedRepair(false);
    }
  }, [open]);

  const activeBot = CHATBOT_LIST.find((b) => b.id === chatbot) || CHATBOT_LIST[0];

  const generatedPrompt = useMemo(
    () =>
      buildChatbotPrompt(chatbot, {
        subjectName,
        language,
        difficulty,
        extraInstructions,
      }),
    [chatbot, subjectName, language, difficulty, extraInstructions]
  );

  if (!open) return null;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      setError('Could not access clipboard automatically — select and copy the prompt text manually.');
    }
  };

  const handleCopyRepairPrompt = async () => {
    if (!error) return;
    try {
      await navigator.clipboard.writeText(buildRepairPrompt(error));
      setCopiedRepair(true);
      setTimeout(() => setCopiedRepair(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSelectJsonFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    const nextFiles = [...uploadedFiles, ...Array.from(fileList)];
    setUploadedFiles(nextFiles);
    try {
      const result = await importCourseFromJsonFiles(nextFiles, {
        subjectName: subjectName.trim() || undefined,
        accent,
        icon,
      });
      setPreview(result);
      setCustomTitle(result.record.subject.name);
      setPastedJson('');
    } catch (err) {
      setPreview(null);
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleRemoveFile = async (index: number) => {
    const nextFiles = uploadedFiles.filter((_, idx) => idx !== index);
    setUploadedFiles(nextFiles);
    setError(null);
    if (nextFiles.length === 0) {
      setPreview(null);
      return;
    }
    try {
      const result = await importCourseFromJsonFiles(nextFiles, {
        subjectName: subjectName.trim() || undefined,
        accent,
        icon,
      });
      setPreview(result);
      setCustomTitle(result.record.subject.name);
    } catch (err) {
      setPreview(null);
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleParsePastedJson = (rawOverride?: string) => {
    const text = (rawOverride ?? pastedJson).trim();
    if (!text) {
      setError('Paste the JSON output from Claude, ChatGPT, or Gemini first.');
      return;
    }
    setError(null);
    try {
      const result = importCourseFromRawJsonStrings([text], {
        subjectName: subjectName.trim() || undefined,
        accent,
        icon,
      });
      setUploadedFiles([]);
      setPreview(result);
      setCustomTitle(result.record.subject.name);
    } catch (err) {
      setPreview(null);
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleConfirmSave = async () => {
    if (!preview) return;
    setSaving(true);
    setError(null);
    try {
      const finalName = customTitle.trim() || preview.record.subject.name;
      const finalRecord: CustomCourseRecord = {
        ...preview.record,
        subject: {
          ...preview.record.subject,
          name: finalName,
          shortName:
            finalName.length <= 18
              ? finalName
              : `${finalName.slice(0, 16).trim()}…`,
          accent,
          icon,
        },
      };
      await saveCustomCourse(finalRecord);
      onCourseCreated(finalRecord);
      // Reset modal state cleanly for next time
      setStep('prompt');
      setSubjectName('');
      setExtraInstructions('');
      setUploadedFiles([]);
      setPastedJson('');
      setPreview(null);
      setCustomTitle('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xs bg-indigo-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">
                {frenchMode ? 'Ajouter votre propre cours' : 'Add Your Own Course'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {frenchMode
                  ? 'Sans clé API · Générez votre pack dans Claude, ChatGPT ou Gemini puis importez-le ici'
                  : 'Zero API keys · Generate your study pack in Claude, ChatGPT, or Gemini and import it here'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xs hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4-Step Visual Pipeline Strip + Step Switcher */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStep('prompt')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-bold transition cursor-pointer ${
                step === 'prompt'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              <span className="font-mono text-[10px] opacity-80">STEP 1</span>
              <span>{frenchMode ? 'Copier le prompt IA' : 'Copy AI Prompt'}</span>
            </button>

            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />

            <button
              type="button"
              onClick={() => setStep('import')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-bold transition cursor-pointer ${
                step === 'import'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              <span className="font-mono text-[10px] opacity-80">STEP 2</span>
              <span>{frenchMode ? 'Importer le JSON' : 'Upload or Paste JSON'}</span>
              {preview && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Database className="w-3.5 h-3.5 text-emerald-500" />
            <span>Saved locally in your browser (IndexedDB)</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3.5 rounded-xs bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">{error}</div>
              </div>
              {step === 'import' && (
                <div className="flex flex-wrap items-center gap-2 pl-6">
                  <button
                    type="button"
                    onClick={handleCopyRepairPrompt}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition cursor-pointer"
                  >
                    {copiedRepair ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedRepair
                      ? 'Repair prompt copied!'
                      : 'Copy Fix Prompt to paste back into your AI'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ==================== STEP 1: COPY TAILORED PROMPT ==================== */}
          {step === 'prompt' && (
            <div className="space-y-5">
              {/* Mini 4-step workflow overview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { n: '01', title: 'Copy Prompt', sub: 'Pick Claude, ChatGPT or Gemini' },
                  { n: '02', title: 'Drop Your Files', sub: 'PDFs, slides, DOCX, photos' },
                  { n: '03', title: 'Get JSON Output', sub: 'Download .json or copy code' },
                  { n: '04', title: 'Import & Study', sub: 'Notes, Flashcards & MCQs ready' },
                ].map((s) => (
                  <div
                    key={s.n}
                    className="p-3 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40"
                  >
                    <div className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {s.n}
                    </div>
                    <div className="text-xs font-bold mt-0.5">{s.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {s.sub}
                    </div>
                  </div>
                ))}
              </div>

              {/* 3 Chatbot Selector Cards */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  1. Choose Your AI Chatbot
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {CHATBOT_LIST.map((bot) => {
                    const active = chatbot === bot.id;
                    return (
                      <button
                        key={bot.id}
                        type="button"
                        onClick={() => {
                          setChatbot(bot.id);
                          setCopiedPrompt(false);
                        }}
                        className={`p-3.5 rounded-xs border text-left transition cursor-pointer space-y-1 ${
                          active
                            ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold">{bot.name}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-xs bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {bot.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                          {bot.exportTip}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Prompt Customization */}
              <div className="p-3.5 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  2. Customize Prompt (Optional)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Subject Name
                    </label>
                    <input
                      type="text"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      placeholder="e.g. Cloud Computing, Finance..."
                      className="w-full px-2.5 py-1.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Course Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as 'en-fr' | 'en' | 'fr')}
                      className="w-full px-2.5 py-1.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="en-fr">Bilingual (English + French)</option>
                      <option value="en">English only (faster / more MCQs)</option>
                      <option value="fr">French only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      MCQ Difficulty
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as 'hard' | 'standard')}
                      className="w-full px-2.5 py-1.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="hard">Exam-Grade / Hard (Recommended)</option>
                      <option value="standard">Balanced (Easy / Medium / Hard)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <input
                    type="text"
                    value={extraInstructions}
                    onChange={(e) => setExtraInstructions(e.target.value)}
                    placeholder="Optional extra focus (e.g. 'Focus heavily on mathematical formulas and proofs' or 'Include tricky SQL queries')"
                    className="w-full px-2.5 py-1.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Tailored Instructions + Copyable Prompt Box */}
              <div className="rounded-xs border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-4 py-3 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold">
                      3. Ready-to-Paste Prompt for {activeBot.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Generates Markdown notes, Summaries, Flashcards & Exam MCQs in the exact app format
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={activeBot.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-semibold hover:border-indigo-500 transition"
                    >
                      Open {activeBot.shortName} <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xs text-xs font-bold transition cursor-pointer ${
                        copiedPrompt
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedPrompt ? 'Copied!' : `Copy ${activeBot.shortName} Prompt`}
                    </button>
                  </div>
                </div>

                {/* Quick 3-line guide for this chatbot */}
                <div className="px-4 py-2.5 bg-indigo-500/5 border-b border-slate-200 dark:border-slate-800">
                  <ol className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {activeBot.steps.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                          {i + 1}.
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <pre className="p-4 bg-slate-950 text-slate-200 text-[11px] font-mono leading-relaxed max-h-56 overflow-y-auto whitespace-pre-wrap select-all">
                  {generatedPrompt}
                </pre>
              </div>

              {/* Footer CTA to Step 2 */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tip: For very large courses (10+ PDFs), you can run the prompt per chapter and upload all JSON files together in Step 2.
                </span>
                <button
                  type="button"
                  onClick={() => setStep('import')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xs bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
                >
                  <span>Next: Upload or Paste JSON</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ==================== STEP 2: UPLOAD OR PASTE JSON ==================== */}
          {step === 'import' && (
            <div className="space-y-5">
              {/* Two-way Input: Upload File(s) OR Paste Raw Output */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Option A: Upload .json file(s) */}
                <div className="p-4 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <FileUp className="w-4 h-4 text-indigo-500" />
                      <span>Option A — Upload .json File(s)</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Upload the <code className="font-mono">course-pack.json</code> downloaded from Claude/ChatGPT, multiple module <code className="font-mono">.json</code> files (merged automatically), or a classmate&apos;s exported pack.
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json,.txt"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      void handleSelectJsonFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-6 px-4 rounded-xs border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-white dark:bg-slate-900 flex flex-col items-center justify-center gap-1.5 text-center transition cursor-pointer"
                  >
                    <Upload className="w-5 h-5 text-indigo-500" />
                    <span className="text-xs font-bold">Click to select .json file(s)</span>
                    <span className="text-[11px] text-slate-500">
                      1 complete pack or multiple chapter .json files
                    </span>
                  </button>

                  {uploadedFiles.length > 0 && (
                    <div className="space-y-1.5">
                      {uploadedFiles.map((f, idx) => (
                        <div
                          key={`${f.name}-${idx}`}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                        >
                          <span className="inline-flex items-center gap-1.5 truncate font-mono text-[11px]">
                            <FileJson className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="truncate">{f.name}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleRemoveFile(idx)}
                            className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                            title="Remove file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Option B: Paste AI Output Directly */}
                <div className="p-4 rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-2.5 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <ClipboardPaste className="w-4 h-4 text-emerald-500" />
                      <span>Option B — Paste AI Reply Directly</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">Auto-cleans ```json</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    No need to create a file — just click <strong>Copy</strong> on Claude, ChatGPT, or Gemini&apos;s output and paste it below.
                  </p>
                  <textarea
                    value={pastedJson}
                    onChange={(e) => setPastedJson(e.target.value)}
                    placeholder='Paste the JSON block here (e.g. { "schema": "ece-study-hub-ai-course-v1", "subjectName": "...", "modules": [...] })'
                    rows={6}
                    className="w-full flex-1 px-3 py-2 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleParsePastedJson()}
                    disabled={!pastedJson.trim()}
                    className="w-full py-2 rounded-xs bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 disabled:opacity-40 text-white text-xs font-bold transition cursor-pointer disabled:cursor-default"
                  >
                    Validate & Preview JSON
                  </button>
                </div>
              </div>

              {/* Live Validated Preview Card */}
              {preview && (
                <div className="p-5 rounded-xs border-2 border-emerald-500/50 bg-emerald-500/5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div>
                        <div className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                          Valid Course Pack Ready to Import!
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {preview.record.subject.description}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                        {preview.stats.modulesCount} modules
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <Layers className="w-3.5 h-3.5 text-amber-500" />
                        {preview.stats.flashcardsCount} cards
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        <Zap className="w-3.5 h-3.5 text-emerald-500" />
                        {preview.stats.mcqsCount} MCQs
                      </span>
                      {preview.stats.hasFrench && (
                        <span className="px-2 py-1 rounded-xs bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                          EN + FR
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Customize Title, Color & Icon */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-emerald-500/20">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Subject Title
                      </label>
                      <input
                        type="text"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Accent Color
                      </label>
                      <div className="flex items-center gap-1.5 pt-1">
                        {ACCENT_PRESETS.map((p) => (
                          <button
                            key={p.value}
                            type="button"
                            onClick={() => setAccent(p.value)}
                            title={p.label}
                            className={`w-6 h-6 rounded-xs bg-gradient-to-br ${p.value} cursor-pointer transition ${
                              accent === p.value ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900' : 'opacity-70 hover:opacity-100'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Category Icon
                      </label>
                      <select
                        value={icon}
                        onChange={(e) => setIcon(e.target.value as SubjectBundle['icon'])}
                        className="w-full px-2.5 py-1.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Detected Modules List */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Detected Modules
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto">
                      {preview.record.subject.chapters.map((ch) => {
                        const modCards = preview.record.subject.flashcards.filter(
                          (c) => c.chapterId === ch.id
                        ).length;
                        const modMcqs = preview.record.subject.mcqs.filter(
                          (q) => q.chapterId === ch.id
                        ).length;
                        return (
                          <div
                            key={ch.id}
                            className="px-2.5 py-1.5 rounded-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="truncate font-medium">
                              <span className="font-mono text-indigo-600 dark:text-indigo-400 mr-1.5">
                                M{String(ch.number).padStart(2, '0')}
                              </span>
                              {ch.title}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 shrink-0">
                              {modCards}c · {modMcqs}q
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {preview.warnings.length > 0 && (
                    <div className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xs px-3 py-2 space-y-0.5">
                      {preview.warnings.map((w, i) => (
                        <div key={i}>• {w}</div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleConfirmSave()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xs bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {saving ? 'Saving to IndexedDB...' : 'Import Course & Start Studying'}
                    </button>
                  </div>
                </div>
              )}

              {/* Back link to Step 1 */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setStep('prompt')}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  ← Back to Step 1 (Copy AI Prompt)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  ExternalLink,
  FileText,
  KeyRound,
  Loader2,
  Send,
  Settings2,
  Sparkles,
  Trash2,
  User,
  WifiOff,
} from 'lucide-react';
import type { ChatMessage, CourseFile, SubjectBundle } from '../types';
import type { AISettings } from '../utils/storage';
import { askGeminiTutor, buildContextPrompt, retrieveRelevantChunks } from '../utils/aiTutor';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AITutorViewProps {
  subject: SubjectBundle;
  files: CourseFile[];
  messages: ChatMessage[];
  onMessagesChange: (next: ChatMessage[]) => void;
  aiSettings: AISettings;
  onSaveAISettings: (next: AISettings) => void;
  serverKeyConfigured: boolean;
  pendingPrompt: { text: string; chapterId?: string } | null;
  onClearPendingPrompt: () => void;
  onOpenFile: (fileId: string) => void;
}

const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Fast & Free-tier friendly)' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Deepest reasoning)' },
  { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
];

export const AITutorView: React.FC<AITutorViewProps> = ({
  subject,
  files,
  messages,
  onMessagesChange,
  aiSettings,
  onSaveAISettings,
  serverKeyConfigured,
  pendingPrompt,
  onClearPendingPrompt,
  onOpenFile,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(aiSettings.apiKey);
  const [tempModel, setTempModel] = useState(aiSettings.model);
  const [copiedContext, setCopiedContext] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const geminiReady = Boolean(aiSettings.apiKey.trim() || serverKeyConfigured);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (pendingPrompt) {
      const { text, chapterId } = pendingPrompt;
      onClearPendingPrompt();
      void sendQuestion(text, chapterId);
    }
  }, [pendingPrompt]);

  const sendQuestion = async (rawText: string, preferChapterId?: string) => {
    const question = rawText.trim();
    if (!question || loading) return;

    setError(null);
    setInput('');

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: Date.now(),
    };

    const nextMessages = [...messages, userMsg];
    onMessagesChange(nextMessages);
    setLoading(true);

    try {
      const result = await askGeminiTutor({
        subject,
        question,
        history: messages,
        files,
        apiKey: aiSettings.apiKey,
        model: aiSettings.model,
        useServerProxy: serverKeyConfigured,
        preferChapterId,
      });

      const botMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: result.content,
        sources: result.sources,
        mode: result.mode,
        timestamp: Date.now(),
      };
      onMessagesChange([...nextMessages, botMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPromptWithContext = () => {
    const query =
      input.trim() ||
      messages.filter((m) => m.role === 'user').slice(-1)[0]?.content ||
      `Explain the key ${subject.name} exam topics`;
    const chunks = retrieveRelevantChunks(subject.id, query, files, 4);
    const fullPrompt = buildContextPrompt(subject.name, query, chunks);
    navigator.clipboard.writeText(fullPrompt);
    setCopiedContext(true);
    setTimeout(() => setCopiedContext(false), 2000);
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAISettings({ apiKey: tempKey.trim(), model: tempModel });
    setShowSettings(false);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-5.5rem)] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base">Gemini Course Tutor</h1>
              {geminiReady ? (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  Gemini Connected · {aiSettings.model}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <WifiOff className="w-3 h-3" /> Offline Course Search Mode
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically retrieves relevant excerpts from all {subject.chapters.length} {subject.name} modules & labs before answering.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyPromptWithContext}
            title="Copy your question + retrieved course context to paste into Antigravity or Gemini Web"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            {copiedContext ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied Context!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy for Antigravity
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setTempKey(aiSettings.apiKey);
              setTempModel(aiSettings.model);
              setShowSettings((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              geminiReady
                ? 'border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> {geminiReady ? 'API Settings' : 'Connect Gemini API'}
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => onMessagesChange([])}
              title="Clear conversation"
              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Gemini API Configuration Drawer */}
      {showSettings && (
        <form
          onSubmit={handleSaveKey}
          className="px-5 py-4 bg-indigo-50/70 dark:bg-indigo-950/30 border-b border-indigo-200/70 dark:border-indigo-900/50 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5" /> Google Gemini API Configuration
            </span>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Get a free Gemini API key <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Gemini API Key (saved only in your local browser; or set GEMINI_API_KEY in study-app/.env)
              </label>
              <input
                type="password"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder={serverKeyConfigured ? 'Using .env key (leave blank or override)' : 'AIzaSy...'}
                className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Gemini Model
              </label>
              <select
                value={tempModel}
                onChange={(e) => setTempModel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {GEMINI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </form>
      )}

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-6 py-8">
            <div className="space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                <Bot className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold">Ask Anything About {subject.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {geminiReady
                  ? `Connected to Gemini with full course RAG across all ${subject.chapters.length} ${subject.name} modules and labs. Ask in English or French!`
                  : 'Works right away in Offline Smart Search mode (searching all your courses, flashcards & summaries) — or connect a free Gemini API key above for full interactive AI tutoring!'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
              {subject.starterPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void sendQuestion(prompt)}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/25 text-xs leading-relaxed text-slate-700 dark:text-slate-300 transition cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white text-sm leading-relaxed whitespace-pre-wrap'
                    : 'bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {msg.role === 'user' ? (
                  msg.content
                ) : (
                  <div className="space-y-3">
                    <MarkdownRenderer content={msg.content} compact />
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-slate-400 mr-1">
                          Sources:
                        </span>
                        {msg.sources.map((src) => (
                          <button
                            key={src.fileId}
                            type="button"
                            onClick={() => onOpenFile(src.fileId)}
                            className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition cursor-pointer"
                          >
                            <FileText className="w-3 h-3" /> {src.chapterTitle}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <span>Searching your course materials & generating answer...</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
            <strong>Error:</strong> {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
        className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-end gap-2.5"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void sendQuestion(input);
            }
          }}
          rows={1}
          placeholder={`Ask about ${subject.topics.join(', ')}...`}
          className="flex-1 px-4 py-2.5 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none max-h-32"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
        >
          <Send className="w-4 h-4" /> Send
        </button>
      </form>
    </div>
  );
};

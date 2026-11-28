import type { StudyProgressState } from '../types';

const STORAGE_KEY = 'ece_bigdata_study_progress_v1';
const AI_SETTINGS_KEY = 'ece_bigdata_ai_settings_v1';
const THEME_KEY = 'ece_bigdata_theme_v1';
const FRENCH_MODE_KEY = 'ece_bigdata_french_mode_v1';

function defaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDefaultProgress(): StudyProgressState {
  return {
    readFiles: [],
    flashcards: {},
    mcqHistory: {},
    examRecords: [],
    chapterNotes: {},
    examDate: defaultExamDate(),
    studyStreakDays: 1,
    lastStudyDate: todayStr(),
  };
}

export function loadProgress(): StudyProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    const defaults = getDefaultProgress();
    const today = todayStr();
    let streak = parsed.studyStreakDays ?? 1;
    const last = parsed.lastStudyDate ?? today;

    if (last !== today) {
      const diffMs = new Date(today).getTime() - new Date(last).getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays === 1) streak += 1;
      else if (diffDays > 1) streak = 1;
    }

    return {
      ...defaults,
      ...parsed,
      studyStreakDays: streak,
      lastStudyDate: today,
    };
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(state: StudyProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota issues
  }
}

export interface AISettings {
  apiKey: string;
  model: string;
}

export function loadAISettings(): AISettings {
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY);
    if (!raw) return { apiKey: '', model: 'gemini-2.5-flash' };
    const parsed = JSON.parse(raw) as Partial<AISettings>;
    return {
      apiKey: parsed.apiKey ?? '',
      model: parsed.model || 'gemini-2.5-flash',
    };
  } catch {
    return { apiKey: '', model: 'gemini-2.5-flash' };
  }
}

export function saveAISettings(settings: AISettings): void {
  try {
    localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadTheme(): 'dark' | 'light' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: 'dark' | 'light'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadFrenchMode(): boolean {
  try {
    return localStorage.getItem(FRENCH_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveFrenchMode(enabled: boolean): void {
  try {
    localStorage.setItem(FRENCH_MODE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
}

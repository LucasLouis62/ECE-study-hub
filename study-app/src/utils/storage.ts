import type { AIProvider, StudyProgressState } from '../types';

const STORAGE_KEY = 'ece_bigdata_study_progress_v1';
const AI_SETTINGS_KEY = 'ece_bigdata_ai_settings_v2';
const LEGACY_AI_SETTINGS_KEY = 'ece_bigdata_ai_settings_v1';
const THEME_KEY = 'ece_bigdata_theme_v1';
const FRENCH_MODE_KEY = 'ece_bigdata_french_mode_v1';
const ONBOARDING_SEEN_KEY = 'ece_study_hub_course_onboarding_v1';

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
  provider: AIProvider;
  keys: Record<AIProvider, string>;
  models: Record<AIProvider, string>;
}

export const DEFAULT_MODELS: Record<AIProvider, string> = {
  gemini: 'gemini-3.6-flash',
  openai: 'gpt-4.1-mini',
  claude: 'claude-haiku-5-5',
};

const DEPRECATED_GEMINI_MODELS = new Set(['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro']);
const DEPRECATED_CLAUDE_MODELS = new Set(['claude-3-5-haiku-latest', 'claude-3-7-sonnet-latest']);

export function getDefaultAISettings(): AISettings {
  return {
    provider: 'gemini',
    keys: {
      gemini: '',
      openai: '',
      claude: '',
    },
    models: { ...DEFAULT_MODELS },
  };
}

export function loadAISettings(): AISettings {
  const defaults = getDefaultAISettings();
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AISettings>;
      return {
        provider:
          parsed.provider === 'openai' || parsed.provider === 'claude' || parsed.provider === 'gemini'
            ? parsed.provider
            : 'gemini',
        keys: {
          gemini: parsed.keys?.gemini ?? '',
          openai: parsed.keys?.openai ?? '',
          claude: parsed.keys?.claude ?? '',
        },
        models: {
          gemini:
            !parsed.models?.gemini || DEPRECATED_GEMINI_MODELS.has(parsed.models.gemini)
              ? DEFAULT_MODELS.gemini
              : parsed.models.gemini,
          openai: parsed.models?.openai || DEFAULT_MODELS.openai,
          claude:
            !parsed.models?.claude || DEPRECATED_CLAUDE_MODELS.has(parsed.models.claude)
              ? DEFAULT_MODELS.claude
              : parsed.models.claude,
        },
      };
    }

    // Migrate legacy v1 Gemini-only settings seamlessly
    const legacyRaw = localStorage.getItem(LEGACY_AI_SETTINGS_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as { apiKey?: string; model?: string };
      return {
        provider: 'gemini',
        keys: {
          gemini: legacy.apiKey ?? '',
          openai: '',
          claude: '',
        },
        models: {
          ...DEFAULT_MODELS,
          gemini: legacy.model || DEFAULT_MODELS.gemini,
        },
      };
    }
    return defaults;
  } catch {
    return defaults;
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

export function hasSeenCourseOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markCourseOnboardingSeen(): void {
  try {
    localStorage.setItem(ONBOARDING_SEEN_KEY, 'true');
  } catch {
    // ignore
  }
}

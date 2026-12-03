export interface CourseHeading {
  level: number;
  text: string;
  id: string;
}

export interface CourseFile {
  id: string;
  subjectId: string;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  fileName: string;
  relativePath: string;
  dirPath: string;
  kind: 'syllabus' | 'course' | 'lab' | 'help';
  title: string;
  duration?: string;
  sourcePdfUrl?: string;
  wordCount: number;
  readingTimeMin: number;
  headings: CourseHeading[];
  content: string;
}

export interface ChapterMeta {
  id: string;
  number: number;
  shortTitle: string;
  title: string;
  accent: string;
  badge: string;
  tags: string[];
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface CodeSnippet {
  title: string;
  language: string;
  code: string;
}

export interface ChapterSummary {
  chapterId: string;
  chapterNumber: number;
  title: string;
  tldr: string;
  keyTakeaways: string[];
  coreConcepts: {
    heading: string;
    points: string[];
  }[];
  comparisons?: ComparisonTable[];
  snippets?: CodeSnippet[];
  examTraps: string[];
}

export interface Flashcard {
  id: string;
  chapterId: string;
  chapterNumber: number;
  topic: string;
  front: string;
  back: string;
  tip?: string;
}

export type CardRating = 'again' | 'hard' | 'good' | 'easy';

export interface FlashcardProgress {
  rating: CardRating;
  reviews: number;
  lastReviewed: number;
}

export interface MCQQuestion {
  id: string;
  chapterId: string;
  chapterNumber: number;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  code?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface MCQAttempt {
  selectedIndex: number;
  correct: boolean;
  timestamp: number;
}

export interface ExamRecord {
  id: string;
  subjectId?: string;
  date: number;
  total: number;
  correct: number;
  durationSec: number;
  byChapter: Record<number, { correct: number; total: number }>;
}

export type ActiveTab =
  | 'dashboard'
  | 'exam-focus'
  | 'reader'
  | 'summaries'
  | 'flashcards'
  | 'mcq'
  | 'cheatsheet'
  | 'tutor';

export type AIProvider = 'gemini' | 'openai' | 'claude';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; chapterTitle: string; fileId: string }[];
  mode?: AIProvider | 'offline';
  timestamp: number;
}

export interface StudyProgressState {
  readFiles: string[];
  flashcards: Record<string, FlashcardProgress>;
  mcqHistory: Record<string, MCQAttempt>;
  examRecords: ExamRecord[];
  chapterNotes: Record<string, string>;
  examDate: string; // YYYY-MM-DD
  studyStreakDays: number;
  lastStudyDate: string;
}

export interface TranslatedCourse {
  title: string;
  content: string;
}

export interface SubjectBundle {
  id: string;
  slotNumber: number;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  icon: 'database' | 'barchart' | 'cpu' | 'brain' | 'shield' | 'cloud' | 'network';
  status: 'active' | 'coming_soon';
  isCustom?: boolean;
  createdAt?: number;
  topics: string[];
  chapters: ChapterMeta[];
  summariesEn: ChapterSummary[];
  summariesFr: ChapterSummary[];
  coursesFr: Record<string, TranslatedCourse>;
  flashcards: Flashcard[];
  mcqs: MCQQuestion[];
  starterPrompts: string[];
}

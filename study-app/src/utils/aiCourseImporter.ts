import type {
  ChapterMeta,
  ChapterSummary,
  CodeSnippet,
  ComparisonTable,
  CourseFile,
  CourseHeading,
  Flashcard,
  MCQQuestion,
  SubjectBundle,
  TranslatedCourse,
} from '../types';
import type { CustomCourseRecord, ExportableCoursePack } from './customCoursesDb';

const CHAPTER_ACCENTS = [
  'from-indigo-500 to-violet-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-cyan-500 to-blue-600',
  'from-rose-500 to-pink-600',
  'from-sky-500 to-indigo-600',
  'from-violet-500 to-purple-600',
  'from-teal-500 to-emerald-600',
];

export interface ImportedCoursePreview {
  record: CustomCourseRecord;
  warnings: string[];
  stats: {
    modulesCount: number;
    flashcardsCount: number;
    mcqsCount: number;
    hasFrench: boolean;
    hasMarkdown: boolean;
    sourceFormat: 'ai-json' | 'course-pack';
  };
}

function slugify(value: string): string {
  const s = value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'module';
}

function extractHeadings(markdown: string): CourseHeading[] {
  const headings: CourseHeading[] = [];
  const counts = new Map<string, number>();
  let inFence = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = line.match(/^(#{1,3})\s+(.+?)\s*$/);
    if (!m) continue;
    const level = m[1].length;
    const text = m[2].replace(/[`*_~]/g, '').trim();
    const base = slugify(text);
    const seen = counts.get(base) || 0;
    counts.set(base, seen + 1);
    headings.push({
      level,
      text,
      id: seen === 0 ? base : `${base}-${seen}`,
    });
  }
  return headings;
}

function countWords(text: string): number {
  const cleaned = text.replace(/[#`*_\-\[\]()>]/g, ' ').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

/**
 * Heals common LLM JSON issues inside string literals:
 * - Unescaped LaTeX backslashes (\frac, \sigma, \to, \times, \text, \beta, \right, \neq, etc.)
 * - Raw literal newlines / tabs inside JSON strings
 * - Trailing commas before } or ]
 */
function repairJsonText(raw: string): string {
  let text = raw.trim();

  // Prefer fenced ```json ... ``` block if present
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1].trim().startsWith('{')) {
    text = fenceMatch[1].trim();
  } else {
    // Extract from outermost { to matching last }
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      text = text.slice(firstBrace, lastBrace + 1);
    }
  }

  // Known LaTeX commands starting with f, t, b, r, n that collide with valid JSON escapes (\f, \t, \b, \r, \n)
  const latexCollisionRe =
    /^(frac|forall|flat|frown|text|textbf|textit|textrm|times|to\b|tanh|theta|tau|top\b|triangle|tilde|tfrac|beta|binom|begin|bar\b|big|Big|bigcap|bigcup|bigoplus|bigotimes|mathbb|mathbf|boldsymbol|bullet|bot\b|right|rightarrow|Rightarrow|rho|rangle|rceil|rfloor|neq|nabla|nu\b|natural|neg\b|not\b|notin|ni\b|norm)/;

  // Walk character-by-character so we ONLY touch inside string literals
  let out = '';
  let inString = false;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    if (!inString) {
      if (ch === '"') {
        inString = true;
      }
      out += ch;
      i++;
      continue;
    }

    // Inside a JSON string
    if (ch === '"') {
      inString = false;
      out += ch;
      i++;
      continue;
    }

    if (ch === '\n') {
      out += '\\n';
      i++;
      continue;
    }
    if (ch === '\r') {
      i++;
      continue;
    }
    if (ch === '\t') {
      out += '\\t';
      i++;
      continue;
    }

    if (ch === '\\') {
      const next = text[i + 1];
      if (next === undefined) {
        out += '\\\\';
        i++;
        continue;
      }

      // Already escaped backslash (\\): keep pair intact
      if (next === '\\') {
        out += '\\\\';
        i += 2;
        continue;
      }

      // Check if \f, \t, \b, \r, \n is actually an unescaped LaTeX command like \frac, \text, \to, \beta, \right, \neq
      const rest = text.slice(i + 1);
      if (latexCollisionRe.test(rest)) {
        out += '\\\\';
        i++;
        continue;
      }

      // Valid JSON escape sequence?
      if ('"/bfnrt'.includes(next)) {
        out += '\\' + next;
        i += 2;
        continue;
      }
      if (next === 'u' && /^[0-9a-fA-F]{4}/.test(text.slice(i + 2, i + 6))) {
        out += text.slice(i, i + 6);
        i += 6;
        continue;
      }

      // Any other backslash (e.g., \sigma, \sum, \partial, \in, \alpha, \left, \cdot, \sqrt): escape it!
      out += '\\\\';
      i++;
      continue;
    }

    out += ch;
    i++;
  }

  // Strip trailing commas outside strings
  out = out.replace(/,\s*([}\]])/g, '$1');
  return out;
}

function parseFlexibleJson(raw: string): Record<string, unknown> {
  const repaired = repairJsonText(raw);
  try {
    const parsed = JSON.parse(repaired);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Top-level JSON must be an object { ... }.');
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('Unexpected end') || msg.includes('Unterminated')) {
      throw new Error(
        `The JSON appears to be cut off before the end (${msg}). Ask the AI to continue or output the complete JSON.`
      );
    }
    throw new Error(`Invalid JSON syntax: ${msg}`);
  }
}

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v.trim() : fallback;
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((item) => (typeof item === 'string' ? item.trim() : String(item ?? '').trim()))
    .filter(Boolean);
}

function parseCorrectIndex(raw: unknown, options: string[]): number {
  if (typeof raw === 'number' && Number.isInteger(raw)) {
    if (raw >= 0 && raw < options.length) return raw;
    if (raw >= 1 && raw <= options.length) return raw - 1;
  }
  if (typeof raw === 'string') {
    const clean = raw.trim().toUpperCase();
    if (clean === 'A') return 0;
    if (clean === 'B') return 1;
    if (clean === 'C') return 2;
    if (clean === 'D') return 3;
    const num = Number(clean);
    if (Number.isInteger(num) && num >= 0 && num < options.length) return num;
    const matchIdx = options.findIndex((o) => o.trim().toLowerCase() === raw.trim().toLowerCase());
    if (matchIdx >= 0) return matchIdx;
  }
  return 0;
}

function normalizeSummary(
  raw: unknown,
  chapterId: string,
  chapterNumber: number,
  fallbackTitle: string
): ChapterSummary {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const tldr = asString(obj.tldr || obj.overview || obj.resume, `Key exam concepts for ${fallbackTitle}.`);
  const keyTakeaways = asStringArray(obj.keyTakeaways || obj.takeaways || obj.keyPoints);

  const rawConcepts = Array.isArray(obj.coreConcepts || obj.concepts)
    ? ((obj.coreConcepts || obj.concepts) as unknown[])
    : [];
  const coreConcepts = rawConcepts
    .map((c) => {
      if (!c || typeof c !== 'object') return null;
      const co = c as Record<string, unknown>;
      const heading = asString(co.heading || co.title || co.name);
      const points = asStringArray(co.points || co.bullets || co.items);
      if (!heading && points.length === 0) return null;
      return { heading: heading || 'Core Concepts', points };
    })
    .filter((c): c is { heading: string; points: string[] } => Boolean(c));

  const rawComparisons = Array.isArray(obj.comparisons || obj.tables)
    ? ((obj.comparisons || obj.tables) as unknown[])
    : [];
  const comparisons: ComparisonTable[] = rawComparisons
    .map((t) => {
      if (!t || typeof t !== 'object') return null;
      const to = t as Record<string, unknown>;
      const headers = asStringArray(to.headers || to.columns);
      const rows = Array.isArray(to.rows)
        ? to.rows
            .filter(Array.isArray)
            .map((r) => (r as unknown[]).map((cell) => String(cell ?? '').trim()))
        : [];
      if (headers.length === 0 || rows.length === 0) return null;
      return {
        title: asString(to.title, 'Comparison'),
        headers,
        rows,
      };
    })
    .filter((t): t is ComparisonTable => Boolean(t));

  const rawSnippets = Array.isArray(obj.snippets || obj.codeSnippets)
    ? ((obj.snippets || obj.codeSnippets) as unknown[])
    : [];
  const snippets: CodeSnippet[] = rawSnippets
    .map((s) => {
      if (!s || typeof s !== 'object') return null;
      const so = s as Record<string, unknown>;
      const code = typeof so.code === 'string' ? so.code.trim() : '';
      if (!code) return null;
      return {
        title: asString(so.title, 'Key Snippet'),
        language: asString(so.language, 'text'),
        code,
      };
    })
    .filter((s): s is CodeSnippet => Boolean(s));

  const examTraps = asStringArray(obj.examTraps || obj.traps || obj.pitfalls);

  return {
    chapterId,
    chapterNumber,
    title: asString(obj.title, fallbackTitle),
    tldr,
    keyTakeaways: keyTakeaways.length > 0 ? keyTakeaways : [tldr],
    coreConcepts:
      coreConcepts.length > 0
        ? coreConcepts
        : [{ heading: 'Key Points', points: keyTakeaways.length > 0 ? keyTakeaways : [tldr] }],
    ...(comparisons.length > 0 ? { comparisons } : {}),
    ...(snippets.length > 0 ? { snippets } : {}),
    examTraps:
      examTraps.length > 0
        ? examTraps
        : ['Double-check definitions, formulas, and edge cases from this module.'],
  };
}

function buildFallbackMarkdown(title: string, summary: ChapterSummary): string {
  const lines: string[] = [`# ${title}`, '', `> ${summary.tldr}`, ''];
  if (summary.keyTakeaways.length > 0) {
    lines.push('## Key Takeaways', '');
    for (const k of summary.keyTakeaways) lines.push(`- ${k}`);
    lines.push('');
  }
  for (const block of summary.coreConcepts) {
    lines.push(`## ${block.heading}`, '');
    for (const p of block.points) lines.push(`- ${p}`);
    lines.push('');
  }
  if (summary.examTraps.length > 0) {
    lines.push('## Exam Traps', '');
    for (const t of summary.examTraps) lines.push(`- **Trap:** ${t}`);
    lines.push('');
  }
  return lines.join('\n');
}

function parseSingleObjectToPreview(
  objs: Record<string, unknown>[],
  overrides?: {
    subjectName?: string;
    accent?: string;
    icon?: SubjectBundle['icon'];
  }
): ImportedCoursePreview {
  const warnings: string[] = [];

  // Format B: Native exported ECE Study Hub .course-pack.json
  if (
    objs.length === 1 &&
    objs[0].format === 'ece-study-hub-course-pack-v1' &&
    objs[0].subject &&
    Array.isArray(objs[0].files)
  ) {
    const pack = objs[0] as unknown as ExportableCoursePack;
    const uniqueId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const subject: SubjectBundle = {
      ...pack.subject,
      id: uniqueId,
      name: overrides?.subjectName?.trim() || pack.subject.name,
      accent: overrides?.accent || pack.subject.accent,
      icon: overrides?.icon || pack.subject.icon,
      status: 'active',
      isCustom: true,
      createdAt: Date.now(),
    };
    const files: CourseFile[] = pack.files.map((f) => ({
      ...f,
      subjectId: uniqueId,
      sourcePdfUrl: undefined,
    }));
    const record: CustomCourseRecord = {
      id: uniqueId,
      subject,
      files,
      createdAt: Date.now(),
    };
    return {
      record,
      warnings,
      stats: {
        modulesCount: subject.chapters.length,
        flashcardsCount: subject.flashcards.length,
        mcqsCount: subject.mcqs.length,
        hasFrench: Object.keys(subject.coursesFr || {}).length > 0,
        hasMarkdown: files.length > 0,
        sourceFormat: 'course-pack',
      },
    };
  }

  // Format A / C: AI-generated JSON (single file or multiple merged module files)
  const first = objs[0];
  const rawSubjectName =
    overrides?.subjectName?.trim() ||
    asString(first.subjectName || first.subject || first.name || first.courseName || first.title) ||
    'Custom Course';
  const rawShortName =
    asString(first.shortName) ||
    (rawSubjectName.length <= 18 ? rawSubjectName : rawSubjectName.slice(0, 16).trim() + '…');
  const rawDescription =
    asString(first.description) ||
    `AI-structured exam revision pack for ${rawSubjectName}.`;

  // Collect all module objects across all uploaded JSON files
  const rawModules: Record<string, unknown>[] = [];
  for (const obj of objs) {
    const mods = obj.modules || obj.chapters || obj.sections;
    if (Array.isArray(mods)) {
      for (const m of mods) {
        if (m && typeof m === 'object') {
          rawModules.push(m as Record<string, unknown>);
        }
      }
    } else if (
      obj.markdown ||
      obj.summary ||
      Array.isArray(obj.flashcards) ||
      Array.isArray(obj.mcqs)
    ) {
      // Single-module JSON object
      rawModules.push(obj);
    }
  }

  if (rawModules.length === 0) {
    throw new Error(
      'No modules found in the JSON. Make sure your JSON includes a "modules" array with summaries, flashcards, and MCQs.'
    );
  }

  const subjectId = `custom-${slugify(rawSubjectName)}-${Date.now().toString(36)}`;
  const chapters: ChapterMeta[] = [];
  const files: CourseFile[] = [];
  const coursesFr: Record<string, TranslatedCourse> = {};
  const summariesEn: ChapterSummary[] = [];
  const summariesFr: ChapterSummary[] = [];
  const flashcards: Flashcard[] = [];
  const mcqs: MCQQuestion[] = [];
  let hasFrench = false;
  let hasMarkdown = false;

  rawModules.forEach((mod, idx) => {
    const num =
      typeof mod.number === 'number' && mod.number > 0 ? Math.floor(mod.number) : idx + 1;
    const title = asString(mod.title || mod.name, `Module ${String(num).padStart(2, '0')}`);
    const shortTitle =
      asString(mod.shortTitle) || (title.length <= 22 ? title : `${title.slice(0, 20).trim()}…`);
    const chapterId = `${String(num).padStart(2, '0')}.${slugify(title)}`;
    const tags = asStringArray(mod.tags);

    chapters.push({
      id: chapterId,
      number: num,
      shortTitle,
      title,
      accent: CHAPTER_ACCENTS[idx % CHAPTER_ACCENTS.length],
      badge: `M${String(num).padStart(2, '0')}`,
      tags: tags.length > 0 ? tags.slice(0, 5) : [shortTitle],
    });

    // Summary EN & FR
    const summaryEn = normalizeSummary(mod.summary || mod.resume, chapterId, num, title);
    summariesEn.push(summaryEn);

    if (mod.summaryFr && typeof mod.summaryFr === 'object') {
      hasFrench = true;
      summariesFr.push(normalizeSummary(mod.summaryFr, chapterId, num, title));
    } else {
      summariesFr.push(summaryEn);
    }

    // Markdown Course File EN & FR
    const rawMd = typeof mod.markdown === 'string' && mod.markdown.trim()
      ? mod.markdown.trim()
      : typeof mod.notes === 'string' && mod.notes.trim()
        ? mod.notes.trim()
        : '';
    if (rawMd) hasMarkdown = true;
    const finalMd = rawMd || buildFallbackMarkdown(title, summaryEn);
    const wordCount = countWords(finalMd);
    const fileId = `${subjectId}/${chapterId}/README.md`;

    files.push({
      id: fileId,
      subjectId,
      chapterId,
      chapterNumber: num,
      chapterTitle: title,
      fileName: 'README.md',
      relativePath: `${chapterId}/README.md`,
      dirPath: chapterId,
      kind: 'course',
      title,
      wordCount,
      readingTimeMin: Math.max(1, Math.round(wordCount / 200)),
      headings: extractHeadings(finalMd),
      content: finalMd,
    });

    if (typeof mod.markdownFr === 'string' && mod.markdownFr.trim()) {
      hasFrench = true;
      const frTitle =
        mod.summaryFr && typeof mod.summaryFr === 'object'
          ? asString((mod.summaryFr as Record<string, unknown>).title, title)
          : title;
      coursesFr[fileId] = {
        title: frTitle,
        content: mod.markdownFr.trim(),
      };
    }

    // Flashcards
    const rawCards = Array.isArray(mod.flashcards || mod.cards)
      ? ((mod.flashcards || mod.cards) as unknown[])
      : [];
    rawCards.forEach((c, cIdx) => {
      if (!c || typeof c !== 'object') return;
      const co = c as Record<string, unknown>;
      const front = asString(co.front || co.question || co.q);
      const back = asString(co.back || co.answer || co.a);
      if (!front || !back) return;
      const tip = asString(co.tip || co.hint);
      flashcards.push({
        id: `${subjectId}-fc-${num}-${cIdx + 1}`,
        chapterId,
        chapterNumber: num,
        topic: asString(co.topic, shortTitle),
        front,
        back,
        ...(tip ? { tip } : {}),
      });
    });

    // MCQs
    const rawMcqs = Array.isArray(mod.mcqs || mod.questions || mod.quiz)
      ? ((mod.mcqs || mod.questions || mod.quiz) as unknown[])
      : [];
    rawMcqs.forEach((q, qIdx) => {
      if (!q || typeof q !== 'object') return;
      const qo = q as Record<string, unknown>;
      const question = asString(qo.question || qo.prompt || qo.q);
      const rawOpts = asStringArray(qo.options || qo.choices);
      if (!question || rawOpts.length < 2) return;

      // Pad or trim to strict 4-tuple
      const fourOpts = [...rawOpts.slice(0, 4)];
      while (fourOpts.length < 4) {
        fourOpts.push('None of the above');
      }
      const options = fourOpts as [string, string, string, string];
      const correctIndex = parseCorrectIndex(
        qo.correctIndex ?? qo.correctAnswer ?? qo.answer ?? qo.correct,
        options
      );
      const rawDiff = asString(qo.difficulty, 'medium').toLowerCase();
      const difficulty: MCQQuestion['difficulty'] =
        rawDiff === 'easy' || rawDiff === 'hard' ? rawDiff : 'medium';
      const code = typeof qo.code === 'string' && qo.code.trim() ? qo.code.trim() : undefined;

      mcqs.push({
        id: `${subjectId}-mcq-${num}-${qIdx + 1}`,
        chapterId,
        chapterNumber: num,
        topic: asString(qo.topic, shortTitle),
        difficulty,
        question,
        ...(code ? { code } : {}),
        options,
        correctIndex,
        explanation: asString(
          qo.explanation || qo.rationale,
          `The correct answer is: ${options[correctIndex]}.`
        ),
      });
    });
  });

  if (flashcards.length === 0) {
    warnings.push('No flashcards were found in the imported JSON (you can still study notes, summaries & MCQs).');
  }
  if (mcqs.length === 0) {
    warnings.push('No MCQs were found in the imported JSON.');
  }

  const allTopics = Array.from(
    new Set(chapters.flatMap((c) => c.tags).filter(Boolean))
  ).slice(0, 8);

  const starterPrompts = [
    `Give me a crisp exam recap of the key concepts in ${rawSubjectName}.`,
    chapters[0]
      ? `Quiz me with 3 tricky exam questions on ${chapters[0].title}.`
      : `Quiz me with 3 tricky exam questions on ${rawSubjectName}.`,
    `What are the biggest exam traps to avoid in ${rawSubjectName}?`,
  ];

  const subject: SubjectBundle = {
    id: subjectId,
    slotNumber: 6,
    name: rawSubjectName,
    shortName: rawShortName,
    description: rawDescription,
    accent: overrides?.accent || CHAPTER_ACCENTS[0],
    icon: overrides?.icon || 'brain',
    status: 'active',
    isCustom: true,
    createdAt: Date.now(),
    topics: allTopics.length > 0 ? allTopics : [rawShortName],
    chapters,
    summariesEn,
    summariesFr,
    flashcards,
    mcqs,
    coursesFr,
    starterPrompts,
  };

  const record: CustomCourseRecord = {
    id: subjectId,
    subject,
    files,
    createdAt: Date.now(),
  };

  return {
    record,
    warnings,
    stats: {
      modulesCount: chapters.length,
      flashcardsCount: flashcards.length,
      mcqsCount: mcqs.length,
      hasFrench,
      hasMarkdown,
      sourceFormat: 'ai-json',
    },
  };
}

export function importCourseFromRawJsonStrings(
  rawStrings: string[],
  overrides?: {
    subjectName?: string;
    accent?: string;
    icon?: SubjectBundle['icon'];
  }
): ImportedCoursePreview {
  const nonEmpty = rawStrings.map((s) => s.trim()).filter(Boolean);
  if (nonEmpty.length === 0) {
    throw new Error('Please upload at least one .json file or paste the AI-generated JSON.');
  }
  const parsedObjects = nonEmpty.map((raw) => parseFlexibleJson(raw));
  return parseSingleObjectToPreview(parsedObjects, overrides);
}

export async function importCourseFromJsonFiles(
  files: File[],
  overrides?: {
    subjectName?: string;
    accent?: string;
    icon?: SubjectBundle['icon'];
  }
): Promise<ImportedCoursePreview> {
  if (files.length === 0) {
    throw new Error('Please select at least one .json file.');
  }
  const texts = await Promise.all(files.map((f) => f.text()));
  return importCourseFromRawJsonStrings(texts, overrides);
}

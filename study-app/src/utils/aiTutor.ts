import type { ChatMessage, CourseFile, SubjectBundle } from '../types';

interface DocChunk {
  fileId: string;
  title: string;
  chapterTitle: string;
  chapterNumber: number;
  heading: string;
  text: string;
  lower: string;
}

const chunkCacheBySubject = new Map<string, DocChunk[]>();

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for',
  'with', 'by', 'as', 'at', 'from', 'that', 'this', 'it', 'be', 'can', 'do', 'does', 'how',
  'what', 'why', 'when', 'where', 'which', 'who', 'explain', 'me', 'about', 'tell', 'give',
  'difference', 'between', 'vs', 'versus', 'compare', 'my', 'course', 'exam', 'question',
  'le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'ou', 'est', 'sont', 'pour',
  'dans', 'sur', 'avec', 'par', 'que', 'qui', 'quoi', 'comment', 'pourquoi', 'explique',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9_.\- ]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function buildChunks(subjectId: string, files: CourseFile[]): DocChunk[] {
  const existing = chunkCacheBySubject.get(subjectId);
  if (existing) return existing;
  const chunks: DocChunk[] = [];

  for (const file of files) {
    const sections = file.content.split(/\n(?=##\s+)/);
    for (const sec of sections) {
      const cleaned = sec
        .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
        .replace(/_The content of this document[\s\S]*$/i, '')
        .trim();
      if (cleaned.length < 40) continue;
      const firstLine = cleaned.split('\n')[0] || file.title;
      const heading = firstLine.replace(/^#+\s*/, '').trim();
      const maxLen = 1400;
      for (let i = 0; i < cleaned.length; i += maxLen) {
        const slice = cleaned.slice(i, i + maxLen);
        chunks.push({
          fileId: file.id,
          title: file.title,
          chapterTitle: file.chapterTitle,
          chapterNumber: file.chapterNumber,
          heading,
          text: slice,
          lower: `${file.chapterTitle} ${file.title} ${heading} ${slice}`.toLowerCase(),
        });
      }
    }
  }

  chunkCacheBySubject.set(subjectId, chunks);
  return chunks;
}

export function retrieveRelevantChunks(
  subjectId: string,
  query: string,
  files: CourseFile[],
  topK = 5,
  preferChapterId?: string
): DocChunk[] {
  const chunks = buildChunks(subjectId, files);
  const terms = tokenize(query);
  if (terms.length === 0) {
    return chunks.slice(0, topK);
  }

  const scored = chunks.map((chunk) => {
    let score = 0;
    const headingLower = chunk.heading.toLowerCase();
    const chapterLower = chunk.chapterTitle.toLowerCase();

    for (const term of terms) {
      if (headingLower.includes(term)) score += 6;
      if (chapterLower.includes(term)) score += 4;
      let idx = 0;
      let count = 0;
      while ((idx = chunk.lower.indexOf(term, idx)) !== -1 && count < 5) {
        count++;
        idx += term.length;
      }
      score += count * 1.5;
    }

    if (preferChapterId && chunk.fileId.startsWith(preferChapterId)) {
      score *= 1.35;
    }
    if (chunk.fileId.endsWith('README')) {
      score *= 1.15;
    }

    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored
    .filter((s) => s.score > 0)
    .slice(0, topK)
    .map((s) => s.chunk);
}

export function buildContextPrompt(
  subjectName: string,
  question: string,
  chunks: DocChunk[]
): string {
  const ctx = chunks
    .map(
      (c, i) =>
        `[Source ${i + 1}: Module ${c.chapterNumber} - ${c.chapterTitle} (${c.title} > ${c.heading})]\n${c.text}`
    )
    .join('\n\n---\n\n');

  return `Course context from ECE ${subjectName}:\n\n${ctx}\n\nStudent question: ${question}`;
}

export function generateOfflineAnswer(
  subject: SubjectBundle,
  question: string,
  files: CourseFile[],
  preferChapterId?: string
): { content: string; sources: { title: string; chapterTitle: string; fileId: string }[] } {
  const chunks = retrieveRelevantChunks(subject.id, question, files, 4, preferChapterId);
  const terms = tokenize(question);

  const matchedCards = subject.flashcards
    .map((card) => {
      const hay = `${card.topic} ${card.front} ${card.back}`.toLowerCase();
      const score = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { card, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const matchedSummaries = subject.summariesEn
    .map((sum) => {
      const hay = `${sum.title} ${sum.tldr} ${sum.keyTakeaways.join(' ')} ${sum.examTraps.join(' ')}`.toLowerCase();
      const score = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { sum, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 1);

  if (chunks.length === 0 && matchedCards.length === 0) {
    return {
      content:
        `I couldn't find an exact keyword match in the offline index for **"${question}"**.\n\n` +
        `### Tips:\n` +
        `- Try specific terms from **${subject.name}** (${subject.topics.join(', ')}).\n` +
        `- Or add your **free Google Gemini API key** above for full conversational AI tutoring grounded in all ${subject.chapters.length} modules!`,
      sources: [],
    };
  }

  const lines: string[] = [];
  lines.push(
    `Here is what your **ECE ${subject.name}** courses say about this *(Offline Smart Search — connect a Gemini API key for full conversational tutoring)*:\n`
  );

  if (matchedCards.length > 0) {
    lines.push(`### Direct Study Card Answers`);
    for (const { card } of matchedCards) {
      lines.push(`**${card.front}** *(Module ${card.chapterNumber} · ${card.topic})*`);
      lines.push(card.back);
      if (card.tip) lines.push(`> **Exam tip:** ${card.tip}`);
      lines.push('');
    }
  }

  if (matchedSummaries.length > 0) {
    const s = matchedSummaries[0].sum;
    lines.push(`### Module ${s.chapterNumber} Summary Context — ${s.title}`);
    lines.push(s.tldr);
    if (s.examTraps.length > 0) {
      lines.push(`\n**Watch out on the exam:** ${s.examTraps[0]}`);
    }
    lines.push('');
  }

  if (chunks.length > 0) {
    lines.push(`### Relevant Excerpts from Your Course Files`);
    for (const c of chunks.slice(0, 2)) {
      const snippet = c.text.slice(0, 480).trim();
      lines.push(`**Module ${c.chapterNumber} · ${c.heading}**`);
      lines.push(`${snippet}${c.text.length > 480 ? '...' : ''}\n`);
    }
  }

  const seen = new Set<string>();
  const sources = chunks
    .filter((c) => {
      if (seen.has(c.fileId)) return false;
      seen.add(c.fileId);
      return true;
    })
    .map((c) => ({
      title: c.title,
      chapterTitle: `M${c.chapterNumber}: ${c.chapterTitle}`,
      fileId: c.fileId,
    }));

  return { content: lines.join('\n'), sources };
}

export async function askGeminiTutor(params: {
  subject: SubjectBundle;
  question: string;
  history: ChatMessage[];
  files: CourseFile[];
  apiKey: string;
  model: string;
  useServerProxy: boolean;
  preferChapterId?: string;
}): Promise<{
  content: string;
  sources: { title: string; chapterTitle: string; fileId: string }[];
  mode: 'gemini' | 'offline';
}> {
  const { subject, question, history, files, apiKey, model, useServerProxy, preferChapterId } = params;
  const chunks = retrieveRelevantChunks(subject.id, question, files, 5, preferChapterId);

  const seen = new Set<string>();
  const sources = chunks
    .filter((c) => {
      if (seen.has(c.fileId)) return false;
      seen.add(c.fileId);
      return true;
    })
    .map((c) => ({
      title: c.title,
      chapterTitle: `M${c.chapterNumber}: ${c.chapterTitle}`,
      fileId: c.fileId,
    }));

  if (!apiKey.trim() && !useServerProxy) {
    const offline = generateOfflineAnswer(subject, question, files, preferChapterId);
    return { ...offline, mode: 'offline' };
  }

  const systemInstruction = `You are an expert academic tutor helping an ECE ING4 student prepare for their "${subject.name}" exam.
Your answers MUST be grounded in the student's actual course materials provided in context (${subject.chapters.length} modules: ${subject.chapters.map((c) => c.title).join(', ')}).

Guidelines:
- Be concise, structured, and exam-focused (use bullet points, bold key terms, short comparison tables or SQL/Python/YAML/DAX snippets when helpful).
- Explicitly cite which Module(s) the information comes from.
- Highlight common exam traps or nuances when relevant.
- Reply in the same language the student asks in (English or French).`;

  const recentHistory = history.slice(-6).map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }],
  }));

  const currentUserPrompt = buildContextPrompt(subject.name, question, chunks);

  const payload = {
    system_instruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      ...recentHistory,
      {
        role: 'user',
        parts: [{ text: currentUserPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.35,
      maxOutputTokens: 2048,
    },
  };

  let response: Response;
  if (apiKey.trim()) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } else {
    response = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, payload }),
    });
  }

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const answer =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') ||
    'No response generated by Gemini.';

  return {
    content: answer,
    sources,
    mode: 'gemini',
  };
}

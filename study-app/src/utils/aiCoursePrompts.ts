export type ChatbotId = 'claude' | 'chatgpt' | 'gemini';

export interface PromptOptions {
  subjectName: string;
  language: 'en-fr' | 'en' | 'fr';
  difficulty: 'hard' | 'standard';
  extraInstructions: string;
}

export interface ChatbotMeta {
  id: ChatbotId;
  name: string;
  shortName: string;
  url: string;
  badge: string;
  steps: string[];
  exportTip: string;
}

export const CHATBOT_LIST: ChatbotMeta[] = [
  {
    id: 'claude',
    name: 'Claude',
    shortName: 'Claude',
    url: 'https://claude.ai/new',
    badge: 'Best JSON & Artifacts',
    steps: [
      'Open claude.ai and attach your course files (PDF, PPTX, DOCX, slides, or notes).',
      'Paste the Claude prompt below and send.',
      'Click "Download" (or "Copy") on the generated course-pack.json artifact, then upload or paste it in Step 2.',
    ],
    exportTip:
      'Claude generates clean JSON artifacts with a built-in Download / Copy button and rarely truncates structure.',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    shortName: 'ChatGPT',
    url: 'https://chatgpt.com/',
    badge: 'Downloadable .json File',
    steps: [
      'Open chatgpt.com and upload your course resources (PDF, slides, notebooks, images, or Word docs).',
      'Paste the ChatGPT prompt below and send.',
      'Download the course-pack.json link ChatGPT creates (or click Copy on the JSON code block) and import it in Step 2.',
    ],
    exportTip:
      'The ChatGPT prompt tells it to validate & export a downloadable .json file via Python (or fallback to a clean JSON block).',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    shortName: 'Gemini',
    url: 'https://gemini.google.com/app',
    badge: 'Huge Context Window',
    steps: [
      'Open gemini.google.com and upload all your PDFs / slide decks at once (even very large courses).',
      'Paste the Gemini prompt below and send.',
      'Click "Copy code" on the generated JSON block (or export from Canvas) and paste it directly into Step 2.',
    ],
    exportTip:
      'Gemini handles very large slide decks and multi-PDF courses in a single chat thanks to its massive context window.',
  },
];

function buildSharedSchemaBlock(opts: PromptOptions): string {
  const subjectHint = opts.subjectName.trim()
    ? `"${opts.subjectName.trim()}"`
    : '"Infer exact subject title from the uploaded course materials"';

  const langRule =
    opts.language === 'en-fr'
      ? `Generate BOTH English ("markdown", "summary") AND French ("markdownFr", "summaryFr") for every module. Keep flashcards & MCQs in English (with key technical terms preserved).`
      : opts.language === 'fr'
        ? `Generate all content (markdown, summary, flashcards, MCQs) in French. Put the French content in "markdown" and "summary" (you may omit "markdownFr" and "summaryFr").`
        : `Generate all content in English. Omit "markdownFr" and "summaryFr".`;

  const difficultyRule =
    opts.difficulty === 'hard'
      ? `Make MCQs exam-grade and challenging (majority "hard" and "medium"): include edge cases, conceptual traps, formulas, or code/query analysis. Distribute correctIndex evenly across 0, 1, 2, and 3.`
      : `Make MCQs balanced across "easy", "medium", and "hard" to test definitions, intuition, and application. Distribute correctIndex evenly across 0, 1, 2, and 3.`;

  const extra = opts.extraInstructions.trim()
    ? `\nEXTRA USER INSTRUCTIONS:\n- ${opts.extraInstructions.trim()}\n`
    : '';

  const frFields =
    opts.language === 'en-fr'
      ? `
      "markdownFr": "# Module 01 — Titre en français\\n\\nNotes de cours structurées en Markdown...",
      "summaryFr": {
        "tldr": "Résumé synthétique en 2 phrases.",
        "keyTakeaways": ["Point clé 1", "Point clé 2", "Point clé 3", "Point clé 4"],
        "coreConcepts": [{ "heading": "Concept clé", "points": ["Détail 1", "Détail 2"] }],
        "comparisons": [{ "title": "Tableau comparatif", "headers": ["Critère", "A", "B"], "rows": [["...", "...", "..."]] }],
        "examTraps": ["Piège d'examen 1", "Piège d'examen 2"]
      },`
      : '';

  return `CONTENT RULES:
1. Analyze EVERY uploaded file thoroughly. Split the course into logical modules (1 module per chapter/session/PDF, or 2–6 cohesive modules if given a single large document).
2. ${langRule}
3. ${difficultyRule}
4. Per module, generate:
   - Rich structured Markdown study notes ("markdown") with headings (##, ###), bullet points, tables, and formulas.
   - A high-yield revision summary ("summary") with tldr, 4–6 keyTakeaways, 2–3 coreConcepts blocks, 1 comparison table, optional code/formula snippets, and 2–3 examTraps.
   - 6–10 active-recall flashcards (each with topic, front, back, optional tip).
   - 6–10 multiple-choice questions (each with topic, difficulty, question, optional code, exactly 4 options, correctIndex 0..3, and a detailed explanation).
5. MATH FORMULAS: Use KaTeX LaTeX ($...$ inline, $$...$$ block). CRITICAL FOR JSON: double-escape every LaTeX backslash inside JSON strings (e.g. "\\\\sigma(x) = \\\\frac{1}{1+e^{-x}}", "\\\\sum_{i=1}^n x_i", "\\\\to").
6. NO HALLUCINATIONS: Stick faithfully to the uploaded course material, notation, definitions, and examples.${extra}
REQUIRED JSON SCHEMA (must follow this exact structure):
{
  "schema": "ece-study-hub-ai-course-v1",
  "subjectName": ${subjectHint},
  "shortName": "Short 2-3 word label",
  "description": "Concise 1-sentence description of what this course covers for exams.",
  "modules": [
    {
      "number": 1,
      "title": "Module Title",
      "shortTitle": "Short Tab Label",
      "tags": ["Topic1", "Topic2", "Topic3"],
      "markdown": "# Module 01 — Title\\n\\n## 1. Core Concepts\\n...",
      "summary": {
        "tldr": "2-sentence executive summary.",
        "keyTakeaways": [
          "Must-know takeaway 1",
          "Must-know takeaway 2",
          "Must-know takeaway 3",
          "Must-know takeaway 4"
        ],
        "coreConcepts": [
          {
            "heading": "Concept Group Title",
            "points": ["Concise point 1", "Concise point 2", "Concise point 3"]
          }
        ],
        "comparisons": [
          {
            "title": "Key Comparison Table",
            "headers": ["Criterion", "Option A", "Option B"],
            "rows": [
              ["Row 1", "Value A1", "Value B1"],
              ["Row 2", "Value A2", "Value B2"]
            ]
          }
        ],
        "snippets": [
          {
            "title": "Key Syntax or Formula",
            "language": "text",
            "code": "Optional code or formula snippet"
          }
        ],
        "examTraps": [
          "Classic exam trap 1 and how to avoid it",
          "Classic exam trap 2 and how to avoid it"
        ]
      },${frFields}
      "flashcards": [
        {
          "topic": "Specific Notion",
          "front": "Clear active-recall question?",
          "back": "Concise, high-yield answer.",
          "tip": "Optional exam mnemonic or trap"
        }
      ],
      "mcqs": [
        {
          "topic": "Specific Notion",
          "difficulty": "hard",
          "question": "Exam-grade question?",
          "code": "Optional code/query/formula block (omit if not needed)",
          "options": ["Choice A", "Choice B", "Choice C", "Choice D"],
          "correctIndex": 2,
          "explanation": "Clear explanation of why the correct option is right and why distractors fail."
        }
      ]
    }
  ]
}`;
}

export function buildChatbotPrompt(chatbot: ChatbotId, opts: PromptOptions): string {
  const shared = buildSharedSchemaBlock(opts);

  if (chatbot === 'claude') {
    return `You are an expert university professor creating a complete exam revision pack for my study web app (ECE Study Hub) from the course files I attached.

CLAUDE OUTPUT INSTRUCTIONS:
- Produce the ENTIRE result as a single valid RFC-8259 JSON artifact (or single \`\`\`json code block) named "course-pack.json".
- Do NOT abbreviate, summarize with "// ...", or truncate any module, flashcard, or MCQ.
- Ensure every JSON string properly escapes newlines (\\n), double quotes (\\"), and LaTeX backslashes (\\\\frac, \\\\sigma, \\\\sum, \\\\to).
- Output ONLY valid JSON inside the artifact/code block so I can download or copy-paste it directly into the app.

${shared}`;
  }

  if (chatbot === 'chatgpt') {
    return `You are an expert university professor creating a complete exam revision pack for my study web app (ECE Study Hub) from the course files I uploaded.

CHATGPT OUTPUT INSTRUCTIONS:
- If you have Python / Code Interpreter available: build the Python dictionary from the attached materials, validate it with \`json.dumps(data, ensure_ascii=False, indent=2)\`, save it as \`course-pack.json\`, and give me a direct download link for \`course-pack.json\`.
- If Code Interpreter is NOT available: output ONLY a single raw \`\`\`json code block with the complete, valid RFC-8259 JSON (no trailing commas, no truncation, no "// ..." placeholders, double-escaped LaTeX backslashes like \\\\frac and \\\\sigma).

${shared}`;
  }

  // Gemini
  return `You are an expert university professor creating a complete exam revision pack for my study web app (ECE Study Hub) from all the course resources I attached.

GEMINI OUTPUT INSTRUCTIONS:
- Return ONLY ONE valid RFC-8259 \`\`\`json code block containing the complete JSON object below (no introductory text, no closing commentary, no trailing commas).
- Do NOT skip chapters, shorten lists, or use placeholders like "...".
- Inside JSON strings, escape newlines as \\n, quotes as \\", and double-escape every LaTeX command (e.g. \\\\frac, \\\\sigma, \\\\sum, \\\\partial, \\\\to).
- Double-check that every MCQ has an array of exactly 4 strings in "options" and an integer "correctIndex" between 0 and 3.

${shared}`;
}

export function buildRepairPrompt(errorMessage: string): string {
  return `The JSON you generated could not be imported into ECE Study Hub because of this error:
"${errorMessage}"

Please fix it and return ONLY ONE complete, strictly valid RFC-8259 \`\`\`json code block:
- Make sure the JSON is NOT cut off and ends cleanly with all closing brackets and braces.
- Remove any trailing commas or comments.
- Escape all newlines inside strings as \\n and double-escape LaTeX backslashes (e.g. \\\\frac, \\\\sigma, \\\\to).
- Ensure every MCQ has exactly 4 options and an integer correctIndex (0-3).`;
}

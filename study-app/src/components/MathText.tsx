import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

function renderKatexHtml(expr: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return expr;
  }
}

/**
 * Tokenizes and renders inline/block LaTeX math ($$...$$, \[...\], $...$, \(...\)),
 * inline code (`...`), and **bold** spans cleanly inside Summaries, Flashcards, and MCQs.
 */
function parseRichMath(input: string, keyPrefix = 't'): React.ReactNode[] {
  // Priority order:
  // 1. Block math: $$...$$ or \[...\]
  // 2. Inline code: `...`
  // 3. Inline LaTeX: \(...\)
  // 4. Inline single-dollar math: $...$ (non-currency, no leading/trailing space)
  // 5. Bold: **...**
  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|`[^`\n]+`|\\\([\s\S]+?\\\)|(?<![\\\d\w])\$(?!\s)(?!\d+(?:[.,]\d+)*(?:[kKMBT]\b|\+?(?=[\s,.;:)|]|$)))([^$\n]+?)(?<!\s)\$(?!\d)|\*\*[^*\n]+?\*\*)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(input.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('$$') && token.endsWith('$$')) {
      const expr = token.slice(2, -2);
      nodes.push(
        <span
          key={key}
          className="block my-1.5 overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: renderKatexHtml(expr, true) }}
        />
      );
    } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
      const expr = token.slice(2, -2);
      nodes.push(
        <span
          key={key}
          className="block my-1.5 overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: renderKatexHtml(expr, true) }}
        />
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[0.9em] font-mono"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      const expr = token.slice(2, -2);
      nodes.push(
        <span
          key={key}
          dangerouslySetInnerHTML={{ __html: renderKatexHtml(expr, false) }}
        />
      );
    } else if (token.startsWith('$') && token.endsWith('$')) {
      const expr = token.slice(1, -1);
      nodes.push(
        <span
          key={key}
          dangerouslySetInnerHTML={{ __html: renderKatexHtml(expr, false) }}
        />
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong key={key} className="font-semibold">
          {parseRichMath(inner, `${key}-b`)}
        </strong>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(input.slice(lastIndex));
  }

  return nodes;
}

export const MathText: React.FC<MathTextProps> = ({ text, className }) => {
  const rendered = useMemo(() => parseRichMath(text), [text]);
  if (className) {
    return <span className={className}>{rendered}</span>;
  }
  return <>{rendered}</>;
};

import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import { Check, Copy, X, ZoomIn } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  compact?: boolean;
}

/**
 * Normalizes LaTeX delimiters (\[...\] / \(...\)) and escapes currency dollar signs
 * outside fenced/inline code so remark-math renders real equations cleanly without
 * mis-parsing prices like "$10,000+" or "100 k$".
 */
function preprocessMarkdownMath(raw: string): string {
  // Split out fenced code blocks (```...```) and inline code (`...`) so code is never touched
  const segments = raw.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return segments
    .map((seg, i) => {
      if (i % 2 === 1) return seg; // Code segment — leave untouched

      let s = seg;
      // Convert LaTeX block \[ ... \] -> $$ ... $$
      s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_m, inner: string) => `\n$$\n${inner.trim()}\n$$\n`);
      // Convert LaTeX inline \( ... \) -> $...$
      s = s.replace(/\\\((.+?)\\\)/g, (_m, inner: string) => `$${inner.trim()}$`);
      // Escape French suffix currency like "100 k$", "10 k$+", "1,5 T$", "1 500 Md$"
      s = s.replace(/(\d(?:\s*(?:k|K|M|B|T|Md)))\$/g, '$1\\$');
      // Escape English prefix currency like "$10,000+", "$100,000", "$1.5T", "$2.50", "$100"
      s = s.replace(
        /(^|[\s(>–—-])\$(\d+(?:[.,]\d+)*(?:[kKMBT]\b|\+(?=[\s,.;:)|]|$)|(?=[\s,.;:)|]|$)))/g,
        '$1\\$$2'
      );
      return s;
    })
    .join('');
}

function CodeBlock({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const isBlock = Boolean(match) || (typeof children === 'string' && children.includes('\n'));

  if (!isBlock) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }

  const extractText = (node: React.ReactNode): string => {
    if (typeof node === 'string') return node;
    if (typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
      return extractText(node.props.children);
    }
    return '';
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(extractText(children));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative group my-1">
      <div className="flex items-center justify-between px-3 py-1.5 text-xs text-slate-400 border-b border-slate-800/80 -mx-5 -mt-4 mb-3 bg-slate-950/60 rounded-t-xl">
        <span className="uppercase tracking-wider font-mono text-[11px] font-medium text-slate-400">
          {match?.[1] || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-slate-800 text-slate-300 transition cursor-pointer"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <code className={className} {...props}>
        {children}
      </code>
    </div>
  );
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, compact }) => {
  const [zoomImg, setZoomImg] = useState<{ src: string; alt: string } | null>(null);
  const processedContent = useMemo(() => preprocessMarkdownMath(content), [content]);

  return (
    <>
      <div
        className={`prose prose-slate dark:prose-invert max-w-none ${
          compact ? 'prose-sm' : 'prose-base'
        } prose-headings:scroll-mt-24 prose-headings:font-bold prose-a:text-indigo-600 dark:prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-indigo-500 prose-blockquote:bg-indigo-50/50 dark:prose-blockquote:bg-indigo-950/30 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg`}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[
            rehypeRaw,
            rehypeSlug,
            [rehypeKatex, { strict: false, throwOnError: false }],
            [rehypeHighlight, { ignoreMissing: true }],
          ]}
          components={{
            code: CodeBlock as never,
            img: ({ src, alt, ...props }) => (
              <span className="relative inline-block group my-3 w-full text-center">
                <img
                  src={src}
                  alt={alt || ''}
                  loading="lazy"
                  onClick={() => src && setZoomImg({ src, alt: alt || '' })}
                  className="mx-auto transition hover:shadow-lg"
                  {...props}
                />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition absolute top-3 right-3 bg-slate-900/80 text-white text-xs px-2 py-1 rounded-md inline-flex items-center gap-1">
                  <ZoomIn className="w-3.5 h-3.5" /> Click to zoom
                </span>
              </span>
            ),
            a: ({ href, children, ...props }) => {
              const isExternal = href?.startsWith('http');
              return (
                <a
                  href={href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  {...props}
                >
                  {children}
                </a>
              );
            },
            table: ({ children, ...props }) => (
              <div className="overflow-x-auto my-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="!my-0" {...props}>
                  {children}
                </table>
              </div>
            ),
          }}
        >
          {processedContent}
        </ReactMarkdown>
      </div>

      {zoomImg && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={() => setZoomImg(null)}
        >
          <button
            type="button"
            onClick={() => setZoomImg(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 text-white hover:bg-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-5xl max-h-[90vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <img
              src={zoomImg.src}
              alt={zoomImg.alt}
              className="max-h-[82vh] max-w-full rounded-xl bg-white p-3 shadow-2xl object-contain"
            />
            {zoomImg.alt && (
              <p className="text-sm text-slate-300 text-center max-w-2xl">{zoomImg.alt}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

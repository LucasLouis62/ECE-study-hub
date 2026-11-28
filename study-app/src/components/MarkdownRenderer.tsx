import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import { Check, Copy, X, ZoomIn } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  compact?: boolean;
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

  return (
    <>
      <div
        className={`prose prose-slate dark:prose-invert max-w-none ${
          compact ? 'prose-sm' : 'prose-base'
        } prose-headings:scroll-mt-24 prose-headings:font-bold prose-a:text-indigo-600 dark:prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-indigo-500 prose-blockquote:bg-indigo-50/50 dark:prose-blockquote:bg-indigo-950/30 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg`}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw, rehypeSlug, [rehypeHighlight, { ignoreMissing: true }]]}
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
          {content}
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

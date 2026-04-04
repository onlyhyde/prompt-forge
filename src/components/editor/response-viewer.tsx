'use client';

import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { ModelBadge } from '@/components/primitives/model-badge';
import type { ModelId } from '@/hooks/use-prompt-analysis';
import {
  Copy,
  Check,
  Loader2,
  DollarSign,
  Hash,
  MessageSquare,
} from 'lucide-react';

export interface ModelResponse {
  modelId: ModelId;
  modelLabel: string;
  content: string;
  tokenCount: number;
  estimatedCost: number;
  isStreaming: boolean;
  error?: string;
}

interface ResponseViewerProps {
  responses: ModelResponse[];
  isRunning: boolean;
  className?: string;
}

// ---------------------------------------------------------------------------
// Escape HTML entities (XSS prevention) — runs before markdown substitutions
// ---------------------------------------------------------------------------

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ---------------------------------------------------------------------------
// Lightweight safe markdown renderer
// All substitutions operate on the escaped string, so no raw HTML can survive.
// ---------------------------------------------------------------------------

function renderMarkdownSafe(text: string): string {
  // Preserve code blocks before escaping rest of text
  const codeBlocks: string[] = [];
  const inlineCodes: string[] = [];

  // Extract fenced code blocks, escape their content, store for re-insertion
  let processed = text.replace(/```[\w]*\n?([\s\S]*?)```/g, (_, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(escapeHtml(code));
    return `\x00CODEBLOCK${idx}\x00`;
  });

  // Extract inline code
  processed = processed.replace(/`([^`]+)`/g, (_, code) => {
    const idx = inlineCodes.length;
    inlineCodes.push(escapeHtml(code));
    return `\x00INLINE${idx}\x00`;
  });

  // Escape everything else
  processed = escapeHtml(processed);

  // Re-insert code blocks
  processed = processed.replace(/\x00CODEBLOCK(\d+)\x00/g, (_, idx) => {
    return `<pre class="code-block"><code>${codeBlocks[Number(idx)]}</code></pre>`;
  });

  // Re-insert inline code
  processed = processed.replace(/\x00INLINE(\d+)\x00/g, (_, idx) => {
    return `<code class="inline-code">${inlineCodes[Number(idx)]}</code>`;
  });

  // Bold and italic (on escaped text — no injection risk)
  processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  processed = processed.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Headers
  processed = processed.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  processed = processed.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  processed = processed.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Bullet lists
  processed = processed.replace(/^[\-\*] (.+)/gm, '<li>$1</li>');

  // Numbered lists
  processed = processed.replace(/^\d+\. (.+)/gm, '<li>$1</li>');

  // Wrap consecutive <li> in <ul>
  processed = processed.replace(/((?:<li>[\s\S]*?<\/li>\n?)+)/g, '<ul>$1</ul>');

  // Paragraph breaks
  processed = processed.replace(/\n\n/g, '</p><p>');
  processed = processed.replace(/\n/g, '<br />');

  return `<p>${processed}</p>`;
}

// ---------------------------------------------------------------------------
// Copy button
// ---------------------------------------------------------------------------

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API not available in some environments
    }
  }, [text]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-all duration-150 focus-ring',
        copied
          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
          : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-white/[0.08] hover:border-white/[0.15]'
      )}
      aria-label="응답 복사"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3" />
          복사됨
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" />
          복사
        </>
      )}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Streaming indicator
// ---------------------------------------------------------------------------

function StreamingDots() {
  return (
    <span className="inline-flex items-center gap-0.5 ml-1" aria-label="스트리밍 중">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse"
          style={{ animationDelay: `${i * 200}ms` }}
        />
      ))}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------

function ResponseSkeleton() {
  return (
    <div className="p-4 animate-pulse">
      <div className="flex flex-col gap-3">
        {[100, 80, 90, 60, 75].map((w, i) => (
          <div key={i} className="h-3 rounded bg-slate-700/60" style={{ width: `${w}%` }} />
        ))}
        <div className="h-3 rounded bg-slate-700/60 w-1/2" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Single response tab content
// ---------------------------------------------------------------------------

function ResponseContent({ response }: { response: ModelResponse }) {
  if (response.error) {
    return (
      <div className="flex items-start gap-2 m-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
        <span className="text-rose-400 text-xs font-medium shrink-0">오류:</span>
        <p className="text-xs text-rose-300">{response.error}</p>
      </div>
    );
  }

  if (response.isStreaming && !response.content) {
    return <ResponseSkeleton />;
  }

  // Safe: content is escaped inside renderMarkdownSafe before any HTML injection
  const safeHtml = renderMarkdownSafe(response.content);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <Hash className="w-3 h-3" />
            <span className="tabular-nums">{response.tokenCount.toLocaleString()} 토큰</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <DollarSign className="w-3 h-3" />
            <span className="tabular-nums">${response.estimatedCost.toFixed(4)}</span>
          </div>
          {response.isStreaming && (
            <div className="flex items-center gap-1 text-[10px] text-indigo-400">
              <Loader2 className="w-3 h-3 animate-spin" />
              스트리밍
            </div>
          )}
        </div>
        {response.content && <CopyButton text={response.content} />}
      </div>

      {/* Content — safeHtml is XSS-safe: all user content is HTML-escaped */}
      <div className="flex-1 overflow-y-auto p-4">
        <div
          className={cn(
            'text-sm text-slate-200 leading-relaxed',
            '[&_h1]:text-base [&_h1]:font-bold [&_h1]:text-slate-100 [&_h1]:mb-2 [&_h1]:mt-3',
            '[&_h2]:text-sm [&_h2]:font-semibold [&_h2]:text-slate-100 [&_h2]:mb-1.5 [&_h2]:mt-2.5',
            '[&_h3]:text-xs [&_h3]:font-semibold [&_h3]:text-slate-200 [&_h3]:mb-1 [&_h3]:mt-2',
            '[&_strong]:text-slate-100 [&_strong]:font-semibold',
            '[&_em]:italic [&_em]:text-slate-300',
            '[&_ul]:list-disc [&_ul]:pl-4 [&_ul]:my-2',
            '[&_li]:mb-0.5 [&_li]:text-slate-300',
            '[&_.code-block]:block [&_.code-block]:bg-slate-900 [&_.code-block]:rounded-lg [&_.code-block]:p-3 [&_.code-block]:text-xs [&_.code-block]:font-mono [&_.code-block]:text-emerald-300 [&_.code-block]:overflow-x-auto [&_.code-block]:my-2',
            '[&_.inline-code]:bg-slate-800 [&_.inline-code]:text-cyan-300 [&_.inline-code]:px-1 [&_.inline-code]:py-0.5 [&_.inline-code]:rounded [&_.inline-code]:text-xs [&_.inline-code]:font-mono',
            '[&_p]:mb-2 [&_p]:leading-relaxed'
          )}
          // safeHtml is generated by renderMarkdownSafe which HTML-escapes all raw content
          // before applying markdown substitutions. No user-provided HTML can appear.
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
        {response.isStreaming && <StreamingDots />}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ResponseViewer({ responses, isRunning, className }: ResponseViewerProps) {
  const [activeModelId, setActiveModelId] = useState<ModelId | null>(
    responses[0]?.modelId ?? null
  );

  const activeResponse =
    responses.find((r) => r.modelId === activeModelId) ?? responses[0] ?? null;

  const isEmpty = !isRunning && responses.length === 0;

  return (
    <div
      className={cn(
        'flex flex-col border-t border-white/[0.08] bg-[#0F172A]',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-white/[0.08] shrink-0 bg-slate-900/40">
        <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          응답
        </span>

        {/* Model tabs */}
        {responses.length > 0 && (
          <div className="flex items-center gap-1 ml-3">
            {responses.map((r) => (
              <button
                key={r.modelId}
                type="button"
                onClick={() => setActiveModelId(r.modelId)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-colors focus-ring',
                  activeModelId === r.modelId
                    ? 'bg-slate-800 border border-white/[0.10] text-slate-200'
                    : 'text-slate-500 hover:text-slate-300'
                )}
              >
                <ModelBadge model={r.modelId} name={r.modelLabel} variant="subtle" />
                {r.isStreaming && <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[140px]">
            <p className="text-xs text-slate-500">실행 버튼을 눌러 응답을 확인하세요.</p>
          </div>
        ) : isRunning && responses.length === 0 ? (
          <ResponseSkeleton />
        ) : activeResponse ? (
          <ResponseContent response={activeResponse} />
        ) : null}
      </div>
    </div>
  );
}

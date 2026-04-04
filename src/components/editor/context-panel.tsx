'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ModelBadge } from '@/components/primitives/model-badge';
import type { ModelId } from '@/hooks/use-prompt-analysis';
import {
  Play,
  History,
  ChevronDown,
  Plus,
  Trash2,
  Variable,
  Settings2,
} from 'lucide-react';

export interface PromptVersion {
  id: string;
  label: string;
  content: string;
  createdAt: Date;
}

export interface VariableEntry {
  name: string;
  value: string;
}

interface ContextPanelProps {
  systemPrompt: string;
  onSystemPromptChange: (value: string) => void;
  variables: VariableEntry[];
  onVariableChange: (index: number, field: 'name' | 'value', value: string) => void;
  onAddVariable: () => void;
  onRemoveVariable: (index: number) => void;
  selectedModel: ModelId;
  onModelChange: (model: ModelId) => void;
  versions: PromptVersion[];
  selectedVersionId: string | null;
  onVersionChange: (id: string) => void;
  onRun: () => void;
  isRunning: boolean;
  className?: string;
}

// ---------------------------------------------------------------------------
// Model options
// ---------------------------------------------------------------------------

const MODEL_OPTIONS: { id: ModelId; label: string; sub: string }[] = [
  { id: 'openai', label: 'GPT-4o', sub: 'OpenAI' },
  { id: 'claude', label: 'Claude 3.5', sub: 'Anthropic' },
  { id: 'gemini', label: 'Gemini 1.5', sub: 'Google' },
];

// ---------------------------------------------------------------------------
// Section wrapper
// ---------------------------------------------------------------------------

function Section({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ContextPanel({
  systemPrompt,
  onSystemPromptChange,
  variables,
  onVariableChange,
  onAddVariable,
  onRemoveVariable,
  selectedModel,
  onModelChange,
  versions,
  selectedVersionId,
  onVersionChange,
  onRun,
  isRunning,
  className,
}: ContextPanelProps) {
  const [modelOpen, setModelOpen] = useState(false);
  const [versionOpen, setVersionOpen] = useState(false);

  const selectedModelOption = MODEL_OPTIONS.find((m) => m.id === selectedModel)!;
  const selectedVersion = versions.find((v) => v.id === selectedVersionId);

  // Close dropdowns on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-dropdown]')) {
        setModelOpen(false);
        setVersionOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div
      className={cn(
        'flex flex-col h-full bg-[#1E293B] border-r border-white/[0.08] overflow-y-auto',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] shrink-0">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          컨텍스트
        </span>
        <Settings2 className="w-3.5 h-3.5 text-slate-500" />
      </div>

      <div className="flex flex-col gap-5 p-4 flex-1">
        {/* Model selector */}
        <Section title="모델" icon={Settings2}>
          <div className="relative" data-dropdown>
            <button
              type="button"
              onClick={() => setModelOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-2 rounded-lg bg-slate-800/80 border border-white/[0.08] hover:border-white/[0.15] px-3 py-2 transition-colors focus-ring"
              aria-expanded={modelOpen}
              aria-haspopup="listbox"
            >
              <div className="flex items-center gap-2">
                <ModelBadge model={selectedModel} name={selectedModelOption.label} />
                <span className="text-xs text-slate-400">{selectedModelOption.sub}</span>
              </div>
              <ChevronDown
                className={cn(
                  'w-3.5 h-3.5 text-slate-500 transition-transform duration-150',
                  modelOpen && 'rotate-180'
                )}
              />
            </button>

            {modelOpen && (
              <div
                role="listbox"
                className="absolute top-full left-0 right-0 mt-1 z-20 rounded-lg bg-slate-900 border border-white/[0.10] shadow-xl overflow-hidden"
              >
                {MODEL_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={opt.id === selectedModel}
                    onClick={() => {
                      onModelChange(opt.id);
                      setModelOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-slate-800 transition-colors',
                      opt.id === selectedModel && 'bg-slate-800'
                    )}
                  >
                    <ModelBadge model={opt.id} name={opt.label} />
                    <span className="text-xs text-slate-400">{opt.sub}</span>
                    {opt.id === selectedModel && (
                      <span className="ml-auto text-indigo-400 text-xs">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </Section>

        {/* System prompt */}
        <Section title="시스템 프롬프트" icon={Settings2} className="flex-1">
          <textarea
            value={systemPrompt}
            onChange={(e) => onSystemPromptChange(e.target.value)}
            placeholder="AI의 역할과 행동 지침을 입력하세요..."
            rows={6}
            className={cn(
              'w-full resize-none rounded-lg bg-slate-800/80 border border-white/[0.08]',
              'hover:border-white/[0.15] focus:border-indigo-500/60 focus:outline-none',
              'px-3 py-2.5 text-xs text-slate-200 placeholder-slate-500 leading-relaxed',
              'transition-colors duration-150 font-mono'
            )}
            spellCheck={false}
          />
        </Section>

        {/* Variables */}
        <Section title="변수" icon={Variable}>
          {variables.length === 0 ? (
            <p className="text-xs text-slate-500 italic">
              프롬프트에서 {'{{변수명}}'} 형식을 사용하면 자동으로 감지됩니다.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {variables.map((variable, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-1.5 rounded-lg bg-slate-800/80 border border-white/[0.08] overflow-hidden">
                    <span className="px-2 py-1.5 text-[10px] text-cyan-400 font-mono bg-slate-900/60 border-r border-white/[0.08] whitespace-nowrap">
                      {variable.name}
                    </span>
                    <input
                      type="text"
                      value={variable.value}
                      onChange={(e) => onVariableChange(idx, 'value', e.target.value)}
                      placeholder="값 입력..."
                      className="flex-1 bg-transparent px-2 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none min-w-0"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveVariable(idx)}
                    className="p-1.5 text-slate-600 hover:text-rose-400 transition-colors rounded focus-ring shrink-0"
                    aria-label={`${variable.name} 변수 삭제`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={onAddVariable}
            className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors py-1 focus-ring rounded"
          >
            <Plus className="w-3.5 h-3.5" />
            변수 추가
          </button>
        </Section>

        {/* Version history */}
        {versions.length > 0 && (
          <Section title="버전" icon={History}>
            <div className="relative" data-dropdown>
              <button
                type="button"
                onClick={() => setVersionOpen((o) => !o)}
                className="w-full flex items-center justify-between gap-2 rounded-lg bg-slate-800/80 border border-white/[0.08] hover:border-white/[0.15] px-3 py-2 text-xs transition-colors focus-ring"
                aria-expanded={versionOpen}
                aria-haspopup="listbox"
              >
                <span className="text-slate-300">
                  {selectedVersion?.label ?? '버전 선택'}
                </span>
                <ChevronDown
                  className={cn(
                    'w-3.5 h-3.5 text-slate-500 transition-transform duration-150',
                    versionOpen && 'rotate-180'
                  )}
                />
              </button>

              {versionOpen && (
                <div
                  role="listbox"
                  className="absolute top-full left-0 right-0 mt-1 z-20 rounded-lg bg-slate-900 border border-white/[0.10] shadow-xl overflow-hidden max-h-48 overflow-y-auto"
                >
                  {versions.map((version) => (
                    <button
                      key={version.id}
                      type="button"
                      role="option"
                      aria-selected={version.id === selectedVersionId}
                      onClick={() => {
                        onVersionChange(version.id);
                        setVersionOpen(false);
                      }}
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-slate-800 transition-colors',
                        version.id === selectedVersionId && 'bg-slate-800'
                      )}
                    >
                      <span className="text-xs text-slate-300">{version.label}</span>
                      <span className="text-[10px] text-slate-500">
                        {version.createdAt.toLocaleDateString('ko-KR', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Section>
        )}
      </div>

      {/* Run button — sticky bottom */}
      <div className="px-4 py-3 border-t border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          className={cn(
            'w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2.5',
            'text-sm font-semibold text-white transition-all duration-150',
            'focus-ring',
            isRunning
              ? 'bg-indigo-600/50 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98]'
          )}
          aria-label="프롬프트 실행"
        >
          {isRunning ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              실행 중...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              실행
            </>
          )}
        </button>
      </div>
    </div>
  );
}

'use client';

import {
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { cn } from '@/lib/utils';
import { ContextPanel, type VariableEntry, type PromptVersion } from './context-panel';
import { PromptEditor } from './prompt-editor';
import { AnalysisPanel } from './analysis-panel';
import { ResponseViewer, type ModelResponse } from './response-viewer';
import { usePromptAnalysis, type ModelId } from '@/hooks/use-prompt-analysis';
import { useTokenCounter } from '@/hooks/use-token-counter';
import {
  PanelLeft,
  PanelRight,
  Maximize2,
  Minimize2,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Variable detection from prompt text
// ---------------------------------------------------------------------------

function extractVariables(text: string): string[] {
  const matches = text.match(/\{\{([\w_]+)\}\}/g) ?? [];
  const unique = Array.from(new Set(matches.map((m) => m.slice(2, -2))));
  return unique;
}

function mergeVariables(
  detected: string[],
  existing: VariableEntry[]
): VariableEntry[] {
  const existingMap = new Map(existing.map((v) => [v.name, v.value]));
  return detected.map((name) => ({
    name,
    value: existingMap.get(name) ?? '',
  }));
}

// ---------------------------------------------------------------------------
// Mock generate API call (replace with real /api/generate when ready)
// ---------------------------------------------------------------------------

async function mockGenerate(
  prompt: string,
  modelId: ModelId
): Promise<string> {
  await new Promise((r) => setTimeout(r, 800 + Math.random() * 600));
  return `[${modelId.toUpperCase()} 모의 응답]\n\n프롬프트를 수신했습니다. 실제 API 연동 후 여기에 모델 응답이 표시됩니다.\n\n**입력 길이:** ${prompt.length}자\n\n> 이 응답은 개발용 모의 응답입니다.`;
}

// ---------------------------------------------------------------------------
// Drag handle for panel resizing
// ---------------------------------------------------------------------------

interface DragHandleProps {
  onDrag: (delta: number) => void;
  className?: string;
}

function DragHandle({ onDrag, className }: DragHandleProps) {
  const isDragging = useRef(false);
  const lastX = useRef(0);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      isDragging.current = true;
      lastX.current = e.clientX;
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    },
    []
  );

  useEffect(() => {
    function onMouseMove(e: MouseEvent) {
      if (!isDragging.current) return;
      const delta = e.clientX - lastX.current;
      lastX.current = e.clientX;
      onDrag(delta);
    }
    function onMouseUp() {
      if (!isDragging.current) return;
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [onDrag]);

  return (
    <div
      onMouseDown={handleMouseDown}
      className={cn(
        'w-1 shrink-0 cursor-col-resize group relative',
        'hover:bg-indigo-500/40 active:bg-indigo-500/60 transition-colors',
        className
      )}
      aria-hidden="true"
    >
      <div className="absolute inset-y-0 -left-1 -right-1" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main workspace
// ---------------------------------------------------------------------------

const INITIAL_VERSIONS: PromptVersion[] = [
  {
    id: 'v1',
    label: 'v1 — 초기 버전',
    content: '',
    createdAt: new Date(Date.now() - 3600_000),
  },
];

export function EditorWorkspace() {
  // Prompt content
  const [promptValue, setPromptValue] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');

  // Variables (auto-detected + manual)
  const [variables, setVariables] = useState<VariableEntry[]>([]);

  // Model
  const [selectedModel, setSelectedModel] = useState<ModelId>('openai');

  // Versions
  const [versions] = useState<PromptVersion[]>(INITIAL_VERSIONS);
  const [selectedVersionId, setSelectedVersionId] = useState<string>('v1');

  // Responses
  const [responses, setResponses] = useState<ModelResponse[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  // Panel visibility (for mobile/tablet controls)
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [responseOpen, setResponseOpen] = useState(false);

  // Panel widths (resizable)
  const [leftWidth, setLeftWidth] = useState(280);
  const [rightWidth, setRightWidth] = useState(320);

  // Analysis hook
  const { analysis, recommendations, security, isLoading: analysisLoading } =
    usePromptAnalysis(promptValue || systemPrompt, selectedModel, 600);

  // Token counter
  const { tokens } = useTokenCounter(promptValue + systemPrompt);

  // ---------------------------------------------------------------------------
  // Auto-detect variables from prompt text
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const fullText = `${systemPrompt}\n${promptValue}`;
    const detected = extractVariables(fullText);
    setVariables((prev) => mergeVariables(detected, prev));
  }, [promptValue, systemPrompt]);

  // ---------------------------------------------------------------------------
  // Technique application (appends boilerplate to editor)
  // ---------------------------------------------------------------------------
  const handleApplyTechnique = useCallback((techniqueId: string) => {
    const snippets: Record<string, string> = {
      'chain-of-thought': '\n\nLet\'s think step by step:\n1. ',
      'few-shot': '\n\nExamples:\nInput: [example input]\nOutput: [example output]\n\nInput: {{input}}\nOutput:',
      'zero-shot': '\n\nRespond directly without examples.',
      'react': '\n\nThought: [reasoning]\nAction: [tool/action]\nObservation: [result]\nFinal Answer: [answer]',
      'self-consistency': '\n\nGenerate 3 independent solutions and select the most consistent answer.',
      'tree-of-thoughts': '\n\nExplore multiple reasoning paths:\nPath 1: ...\nPath 2: ...\nPath 3: ...\nBest path: ',
      'rag': '\n\n<context>\n{{retrieved_documents}}\n</context>\n\nBased only on the context above, answer: {{question}}',
      'reflexion': '\n\nAttempt: [initial answer]\nReflect: [what could be improved?]\nRevised answer: ',
      'program-aided': '\n\n```python\n# Write code to solve this\n```\n\nResult: ',
      'directional-stimulus': '\n\nKeywords/hints: [keyword1, keyword2]\nDirection: [style/tone hint]',
    };
    const snippet = snippets[techniqueId] ?? `\n\n[${techniqueId} 기법 적용]`;
    setPromptValue((prev) => prev + snippet);
  }, []);

  // ---------------------------------------------------------------------------
  // Run prompt
  // ---------------------------------------------------------------------------
  const handleRun = useCallback(async () => {
    const combined = systemPrompt
      ? `${systemPrompt}\n\n${promptValue}`
      : promptValue;

    if (!combined.trim()) return;

    setIsRunning(true);
    setResponseOpen(true);

    // Apply variable substitution
    let resolved = combined;
    variables.forEach(({ name, value }) => {
      if (value) {
        resolved = resolved.replace(new RegExp(`\\{\\{${name}\\}\\}`, 'g'), value);
      }
    });

    const initialResponse: ModelResponse = {
      modelId: selectedModel,
      modelLabel: selectedModel === 'openai' ? 'GPT-4o' : selectedModel === 'claude' ? 'Claude 3.5' : 'Gemini 1.5',
      content: '',
      tokenCount: tokens,
      estimatedCost: 0,
      isStreaming: true,
    };
    setResponses([initialResponse]);

    try {
      const content = await mockGenerate(resolved, selectedModel);
      const finalResponse: ModelResponse = {
        ...initialResponse,
        content,
        tokenCount: tokens,
        estimatedCost: parseFloat(((tokens / 1000) * 0.005).toFixed(6)),
        isStreaming: false,
      };
      setResponses([finalResponse]);
    } catch {
      setResponses([{
        ...initialResponse,
        isStreaming: false,
        error: '응답 생성 중 오류가 발생했습니다.',
      }]);
    } finally {
      setIsRunning(false);
    }
  }, [systemPrompt, promptValue, variables, selectedModel, tokens]);

  // Listen for Cmd+Enter from Monaco
  useEffect(() => {
    function handler() { handleRun(); }
    window.addEventListener('prompt-forge:run', handler);
    return () => window.removeEventListener('prompt-forge:run', handler);
  }, [handleRun]);

  // ---------------------------------------------------------------------------
  // Version change
  // ---------------------------------------------------------------------------
  const handleVersionChange = useCallback(
    (id: string) => {
      setSelectedVersionId(id);
      const version = versions.find((v) => v.id === id);
      if (version) setPromptValue(version.content);
    },
    [versions]
  );

  // ---------------------------------------------------------------------------
  // Variable operations
  // ---------------------------------------------------------------------------
  const handleVariableChange = useCallback(
    (index: number, field: 'name' | 'value', value: string) => {
      setVariables((prev) => {
        const updated = [...prev];
        updated[index] = { ...updated[index], [field]: value };
        return updated;
      });
    },
    []
  );

  const handleAddVariable = useCallback(() => {
    setVariables((prev) => [...prev, { name: `var${prev.length + 1}`, value: '' }]);
  }, []);

  const handleRemoveVariable = useCallback((index: number) => {
    setVariables((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // ---------------------------------------------------------------------------
  // Panel drag handlers
  // ---------------------------------------------------------------------------
  const handleLeftDrag = useCallback((delta: number) => {
    setLeftWidth((w) => Math.max(200, Math.min(420, w + delta)));
  }, []);

  const handleRightDrag = useCallback((delta: number) => {
    setRightWidth((w) => Math.max(240, Math.min(480, w - delta)));
  }, []);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#0F172A]">
      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.08] shrink-0 bg-slate-900/60">
        <div className="flex items-center gap-2">
          {/* Left panel toggle (lg: always visible, sm: toggle) */}
          <button
            type="button"
            onClick={() => setLeftPanelOpen((o) => !o)}
            className={cn(
              'p-1.5 rounded-md text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors focus-ring lg:hidden',
              leftPanelOpen && 'text-indigo-400 bg-slate-800'
            )}
            aria-label="좌측 패널 토글"
            title="컨텍스트 패널"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="flex flex-col">
            <h1 className="text-sm font-semibold text-slate-100">프롬프트 에디터</h1>
            <p className="text-[10px] text-slate-500 hidden sm:block">
              실시간 분석 · AI 기법 추천 · 보안 스캔
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Response panel toggle */}
          <button
            type="button"
            onClick={() => setResponseOpen((o) => !o)}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors focus-ring',
              responseOpen
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
            )}
          >
            {responseOpen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">응답</span>
          </button>

          {/* Right panel toggle */}
          <button
            type="button"
            onClick={() => setRightPanelOpen((o) => !o)}
            className={cn(
              'p-1.5 rounded-md text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors focus-ring',
              rightPanelOpen && 'text-indigo-400 bg-slate-800'
            )}
            aria-label="분석 패널 토글"
            title="분석 패널"
          >
            <PanelRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Three-panel body ─────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left panel */}
        <div
          className={cn(
            'shrink-0 transition-all duration-200',
            // On lg+: always shown; on smaller: only when toggled (overlaps)
            leftPanelOpen
              ? 'flex'
              : 'hidden lg:hidden'
          )}
          style={{ width: leftWidth }}
        >
          <ContextPanel
            systemPrompt={systemPrompt}
            onSystemPromptChange={setSystemPrompt}
            variables={variables}
            onVariableChange={handleVariableChange}
            onAddVariable={handleAddVariable}
            onRemoveVariable={handleRemoveVariable}
            selectedModel={selectedModel}
            onModelChange={(m) => setSelectedModel(m as ModelId)}
            versions={versions}
            selectedVersionId={selectedVersionId}
            onVersionChange={handleVersionChange}
            onRun={handleRun}
            isRunning={isRunning}
            className="w-full"
          />
        </div>

        {/* Left drag handle */}
        {leftPanelOpen && (
          <DragHandle onDrag={handleLeftDrag} className="hidden lg:block" />
        )}

        {/* Center: editor + response viewer */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Editor */}
          <div
            className={cn(
              'flex-1 min-h-0',
              responseOpen && responses.length > 0 && 'flex-[3]'
            )}
          >
            <PromptEditor
              value={promptValue}
              onChange={setPromptValue}
              className="h-full"
            />
          </div>

          {/* Response viewer (collapsible) */}
          {responseOpen && (
            <ResponseViewer
              responses={responses}
              isRunning={isRunning}
              className="flex-[2] min-h-[180px] max-h-[50%]"
            />
          )}
        </div>

        {/* Right drag handle */}
        {rightPanelOpen && (
          <DragHandle onDrag={handleRightDrag} className="hidden lg:block" />
        )}

        {/* Right panel */}
        {rightPanelOpen && (
          <div
            className="shrink-0 hidden md:flex"
            style={{ width: rightWidth }}
          >
            <AnalysisPanel
              analysis={analysis}
              recommendations={recommendations}
              security={security}
              isLoading={analysisLoading}
              onApplyTechnique={handleApplyTechnique}
              className="w-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}

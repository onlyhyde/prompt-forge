'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import Editor, { OnMount, OnChange } from '@monaco-editor/react';
import type { editor as MonacoEditor } from 'monaco-editor';
import { cn } from '@/lib/utils';
import { useTokenCounter } from '@/hooks/use-token-counter';
import { Hash } from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type MessageRole = 'system' | 'user' | 'assistant';

interface Message {
  role: MessageRole;
  content: string;
}

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  messages?: Message[];
  onMessagesChange?: (messages: Message[]) => void;
  className?: string;
}

// ---------------------------------------------------------------------------
// Tab config
// ---------------------------------------------------------------------------

const TABS: { role: MessageRole; label: string }[] = [
  { role: 'system', label: '시스템' },
  { role: 'user', label: '사용자' },
  { role: 'assistant', label: '어시스턴트' },
];

const ROLE_PLACEHOLDER: Record<MessageRole, string> = {
  system:
    'AI의 역할, 행동 지침, 출력 형식을 정의하세요.\n\n예시:\nYou are an expert Korean copywriter...',
  user: '사용자 메시지를 입력하세요. {{변수명}} 형식으로 변수를 사용할 수 있습니다.',
  assistant: '어시스턴트의 응답 형식이나 예시를 입력하세요.',
};

// ---------------------------------------------------------------------------
// Monaco theme setup (runs once)
// ---------------------------------------------------------------------------

let themeRegistered = false;

function definePromptForgeTheme(monaco: typeof import('monaco-editor')) {
  if (themeRegistered) return;
  themeRegistered = true;

  monaco.editor.defineTheme('prompt-forge-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      // Variables {{...}} → cyan
      { token: 'variable.template', foreground: '22D3EE', fontStyle: 'bold' },
      // XML tags → emerald green
      { token: 'tag.template', foreground: '34D399' },
      { token: 'tag.close.template', foreground: '34D399' },
      // Role/instruction keywords → violet
      { token: 'keyword.template', foreground: 'A78BFA', fontStyle: 'bold' },
      // String literals
      { token: 'string', foreground: 'A3E635' },
      // Comments
      { token: 'comment', foreground: '64748B', fontStyle: 'italic' },
    ],
    colors: {
      'editor.background': '#0F172A',
      'editor.foreground': '#E2E8F0',
      'editorLineNumber.foreground': '#334155',
      'editorLineNumber.activeForeground': '#64748B',
      'editor.selectionBackground': '#6366F120',
      'editor.inactiveSelectionBackground': '#6366F110',
      'editorCursor.foreground': '#6366F1',
      'editor.lineHighlightBackground': '#1E293B80',
      'editorIndentGuide.background': '#1E293B',
      'editorIndentGuide.activeBackground': '#334155',
      'scrollbarSlider.background': '#334155',
      'scrollbarSlider.hoverBackground': '#475569',
    },
  });

  // Register a simple prompt language with token highlighting
  monaco.languages.register({ id: 'prompt' });
  monaco.languages.setMonarchTokensProvider('prompt', {
    tokenizer: {
      root: [
        // Variables {{...}}
        [/\{\{[^}]+\}\}/, 'variable.template'],
        // XML-style tags
        [/<\/[A-Za-z_][\w.-]*>/, 'tag.close.template'],
        [/<[A-Za-z_][\w.-]*[^>]*>/, 'tag.template'],
        // Role keywords
        [
          /\b(You are|Act as|Your role|As a|As an|Role:|Task:|Context:|Format:|Example:|Output:|Input:|System:|Instruction:|Note:|Always|Never|Respond|Generate|Write|Analyze|Summarize|Translate|Extract|Classify)\b/,
          'keyword.template',
        ],
      ],
    },
  });
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function PromptEditor({
  value,
  onChange,
  messages,
  onMessagesChange,
  className,
}: PromptEditorProps) {
  const [activeTab, setActiveTab] = useState<MessageRole>('user');
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const { tokens } = useTokenCounter(value);

  // Determine which content to show: if messages mode is active, show by tab; otherwise direct value
  const isMultiMessage = Boolean(messages && onMessagesChange);

  const activeContent = isMultiMessage
    ? (messages?.find((m) => m.role === activeTab)?.content ?? '')
    : value;

  const handleEditorMount: OnMount = useCallback(
    (editorInstance, monaco) => {
      editorRef.current = editorInstance;
      definePromptForgeTheme(monaco);
      editorInstance.updateOptions({ theme: 'prompt-forge-dark' });

      // Add keyboard shortcut: Cmd+Enter to trigger run (propagate as custom event)
      editorInstance.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
        () => {
          window.dispatchEvent(new CustomEvent('prompt-forge:run'));
        }
      );
    },
    []
  );

  const handleChange: OnChange = useCallback(
    (newValue) => {
      const val = newValue ?? '';
      if (isMultiMessage && messages && onMessagesChange) {
        const updated = messages.map((m) =>
          m.role === activeTab ? { ...m, content: val } : m
        );
        // If the tab doesn't exist yet, add it
        if (!updated.find((m) => m.role === activeTab)) {
          updated.push({ role: activeTab, content: val });
        }
        onMessagesChange(updated);
      } else {
        onChange(val);
      }
    },
    [activeTab, isMultiMessage, messages, onMessagesChange, onChange]
  );

  // Sync editor content when switching tabs
  useEffect(() => {
    if (editorRef.current) {
      const model = editorRef.current.getModel();
      if (model && model.getValue() !== activeContent) {
        editorRef.current.setValue(activeContent);
      }
    }
  }, [activeTab, activeContent]);

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Tab bar */}
      {isMultiMessage && (
        <div className="flex items-center gap-0 border-b border-white/[0.08] shrink-0 bg-slate-900/60 px-2">
          {TABS.map((tab) => {
            const hasContent = messages?.find((m) => m.role === tab.role)?.content?.trim();
            return (
              <button
                key={tab.role}
                type="button"
                onClick={() => setActiveTab(tab.role)}
                className={cn(
                  'relative flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium transition-colors focus-ring rounded-t',
                  activeTab === tab.role
                    ? 'text-slate-100 border-b-2 border-indigo-500 -mb-px bg-[#0F172A]'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'
                )}
                aria-selected={activeTab === tab.role}
                role="tab"
              >
                {tab.label}
                {hasContent && (
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      activeTab === tab.role ? 'bg-indigo-400' : 'bg-slate-600'
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Editor area */}
      <div className="flex-1 relative min-h-0">
        <Editor
          language="prompt"
          value={activeContent}
          onChange={handleChange}
          onMount={handleEditorMount}
          theme="prompt-forge-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontLigatures: true,
            lineNumbers: 'on',
            lineNumbersMinChars: 3,
            wordWrap: 'on',
            wordWrapColumn: 100,
            scrollBeyondLastLine: false,
            padding: { top: 16, bottom: 16 },
            renderLineHighlight: 'line',
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            contextmenu: false,
            quickSuggestions: false,
            parameterHints: { enabled: false },
            suggestOnTriggerCharacters: false,
            acceptSuggestionOnEnter: 'off',
            tabCompletion: 'off',
            foldingHighlight: false,
            selectionHighlight: false,
            occurrencesHighlight: 'off',
            renderWhitespace: 'none',
            scrollbar: {
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
              useShadows: false,
            },
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            overviewRulerBorder: false,
          }}
          loading={
            <div className="flex items-center justify-center h-full bg-[#0F172A]">
              <div className="flex items-center gap-2 text-slate-500 text-xs">
                <span className="w-4 h-4 border-2 border-slate-700 border-t-indigo-500 rounded-full animate-spin" />
                에디터 로딩 중...
              </div>
            </div>
          }
        />

        {/* Placeholder overlay when empty */}
        {!activeContent && (
          <div className="absolute top-4 left-14 pointer-events-none">
            <p className="text-sm text-slate-600 font-mono leading-relaxed whitespace-pre-line">
              {ROLE_PLACEHOLDER[isMultiMessage ? activeTab : 'user']}
            </p>
          </div>
        )}
      </div>

      {/* Footer: token count + hint */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-white/[0.08] bg-slate-900/40 shrink-0">
        <span className="text-[10px] text-slate-600 hidden sm:block">
          Cmd+Enter로 실행
        </span>
        <div className="flex items-center gap-1.5 ml-auto">
          <Hash className="w-3 h-3 text-slate-600" />
          <span className="text-[10px] text-slate-500 tabular-nums">
            {tokens.toLocaleString()} 토큰 (추정)
          </span>
        </div>
      </div>
    </div>
  );
}

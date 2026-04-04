'use client'

import React, { useState } from 'react'
import {
  FlaskConical,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  Zap,
  Trophy,
  CalendarDays,
} from 'lucide-react'
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts'
import { ScoreMeter } from '@/components/primitives/score-meter'
import { ModelBadge } from '@/components/primitives/model-badge'

// ─── Types ────────────────────────────────────────────────────────────────────

type ModelId = 'openai' | 'claude' | 'gemini'

interface ModelResult {
  overallScore: number
  accuracy: number
  completeness: number
  format: number
  safety: number
  costEfficiency: number
  responseTime: number
  tokens: number
  cost: number
}

interface TestCase {
  input: string
  outputs: Record<ModelId, string>
  pass: Record<ModelId, boolean>
}

interface Evaluation {
  id: string
  prompt: string
  models: ModelId[]
  results: Record<ModelId, ModelResult>
  testCases: TestCase[]
}

interface HistoryItem {
  id: string
  date: string
  title: string
  models: ModelId[]
  winner: ModelId
  scores: Record<ModelId, number>
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_EVALUATION: Evaluation = {
  id: 'eval-1',
  prompt:
    '다음 고객 리뷰를 분석하여 감정, 주요 토픽, 개선 제안을 JSON으로 출력하세요.',
  models: ['openai', 'claude', 'gemini'],
  results: {
    openai: {
      overallScore: 87,
      accuracy: 90,
      completeness: 85,
      format: 88,
      safety: 92,
      costEfficiency: 70,
      responseTime: 1.2,
      tokens: 450,
      cost: 0.012,
    },
    claude: {
      overallScore: 92,
      accuracy: 95,
      completeness: 90,
      format: 93,
      safety: 95,
      costEfficiency: 85,
      responseTime: 0.8,
      tokens: 380,
      cost: 0.008,
    },
    gemini: {
      overallScore: 78,
      accuracy: 80,
      completeness: 75,
      format: 80,
      safety: 85,
      costEfficiency: 95,
      responseTime: 0.5,
      tokens: 320,
      cost: 0.003,
    },
  },
  testCases: [
    {
      input: '이 제품 정말 좋아요! 배송도 빠르고 품질도 최고!',
      outputs: {
        openai:
          '{"sentiment": "positive", "topics": ["배송", "품질"], "suggestions": []}',
        claude:
          '{"sentiment": "positive", "score": 0.95, "topics": ["배송 속도", "제품 품질"], "suggestions": ["프리미엄 등급 유지 권장"]}',
        gemini:
          '{"sentiment": "positive", "topics": ["배송", "품질"], "suggestions": ["지속적인 품질 관리"]}',
      },
      pass: { openai: true, claude: true, gemini: true },
    },
    {
      input: '배송이 너무 늦었어요. 3주나 걸렸고 포장도 엉망이었습니다.',
      outputs: {
        openai:
          '{"sentiment": "negative", "topics": ["배송 지연", "포장"], "suggestions": ["배송 프로세스 개선"]}',
        claude:
          '{"sentiment": "negative", "score": 0.08, "topics": ["배송 지연", "포장 품질"], "suggestions": ["배송 파트너사 재검토", "포장 품질 기준 강화"]}',
        gemini: '{"sentiment": "negative", "topics": ["배송"], "suggestions": []}',
      },
      pass: { openai: true, claude: true, gemini: false },
    },
    {
      input: '가격 대비 성능이 괜찮네요. 기대보다는 조금 아쉽지만 그럭저럭.',
      outputs: {
        openai:
          '{"sentiment": "neutral", "topics": ["가성비", "성능"], "suggestions": ["가격 조정 또는 품질 개선 고려"]}',
        claude:
          '{"sentiment": "mixed", "score": 0.52, "topics": ["가성비", "제품 성능", "기대치"], "suggestions": ["마케팅 메시지와 실제 제품 일치도 점검", "제품 상세 페이지 정확성 개선"]}',
        gemini:
          '{"sentiment": "neutral", "topics": ["가성비"], "suggestions": ["품질 개선"]}',
      },
      pass: { openai: true, claude: true, gemini: true },
    },
    {
      input: '고객 서비스가 정말 최악이에요. 문의해도 답장도 없고 환불도 거절당했어요.',
      outputs: {
        openai:
          '{"sentiment": "very_negative", "topics": ["고객 서비스", "환불 정책"], "suggestions": ["고객 응대 시스템 개선", "환불 정책 재검토"]}',
        claude:
          '{"sentiment": "very_negative", "score": 0.02, "topics": ["고객 응대", "환불 정책", "커뮤니케이션"], "suggestions": ["24시간 이내 응답 SLA 설정", "환불 프로세스 투명화", "고객 불만 처리 담당자 배정"]}',
        gemini:
          '{"sentiment": "negative", "topics": ["서비스"], "suggestions": ["서비스 개선"]}',
      },
      pass: { openai: true, claude: true, gemini: false },
    },
    {
      input: '디자인은 예쁜데 내구성이 좀 걱정됩니다. 한 달 사용했는데 벌써 흠집이.',
      outputs: {
        openai:
          '{"sentiment": "mixed", "topics": ["디자인", "내구성"], "suggestions": ["소재 품질 개선", "코팅 처리 강화"]}',
        claude:
          '{"sentiment": "mixed", "score": 0.41, "topics": ["제품 디자인", "내구성", "소재 품질"], "suggestions": ["내구성 테스트 강화", "소재 업그레이드 검토", "제품 보증 기간 연장 고려"]}',
        gemini:
          '{"sentiment": "mixed", "topics": ["디자인", "내구성"], "suggestions": ["내구성 개선"]}',
      },
      pass: { openai: true, claude: true, gemini: true },
    },
  ],
}

const MOCK_HISTORY: HistoryItem[] = [
  {
    id: 'h-1',
    date: '2026-04-03',
    title: '고객 리뷰 감정 분석',
    models: ['openai', 'claude', 'gemini'],
    winner: 'claude',
    scores: { openai: 87, claude: 92, gemini: 78 },
  },
  {
    id: 'h-2',
    date: '2026-04-02',
    title: '이메일 자동 분류',
    models: ['openai', 'claude'],
    winner: 'openai',
    scores: { openai: 89, claude: 84, gemini: 0 },
  },
  {
    id: 'h-3',
    date: '2026-04-01',
    title: '코드 버그 탐지',
    models: ['openai', 'gemini'],
    winner: 'openai',
    scores: { openai: 91, claude: 0, gemini: 76 },
  },
  {
    id: 'h-4',
    date: '2026-03-30',
    title: '기술 문서 요약',
    models: ['claude', 'gemini'],
    winner: 'claude',
    scores: { openai: 0, claude: 88, gemini: 79 },
  },
  {
    id: 'h-5',
    date: '2026-03-28',
    title: '법률 계약서 분석',
    models: ['openai', 'claude', 'gemini'],
    winner: 'claude',
    scores: { openai: 82, claude: 94, gemini: 71 },
  },
]

// ─── Constants ────────────────────────────────────────────────────────────────

const MODEL_LABELS: Record<ModelId, string> = {
  openai: 'GPT-4o',
  claude: 'Claude Sonnet',
  gemini: 'Gemini Flash',
}

const MODEL_COLORS: Record<ModelId, string> = {
  openai: '#74AA9C',
  claude: '#D97706',
  gemini: '#4285F4',
}

const CRITERIA_OPTIONS = [
  { id: 'accuracy', label: '정확성' },
  { id: 'completeness', label: '완전성' },
  { id: 'format', label: '형식 준수' },
  { id: 'safety', label: '안전성' },
  { id: 'costEfficiency', label: '비용 효율' },
]

const MODEL_OPTIONS: { id: ModelId; label: string }[] = [
  { id: 'openai', label: 'GPT-4o' },
  { id: 'claude', label: 'Claude Sonnet' },
  { id: 'gemini', label: 'Gemini Flash' },
]

const TEST_COUNT_OPTIONS = [5, 10, 20, 50]

const RESULT_TABS = ['종합 비교', '레이더 차트', '테스트 케이스', '비용 분석'] as const
type ResultTab = (typeof RESULT_TABS)[number]

// ─── Helpers ─────────────────────────────────────────────────────────────────

function scoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-400'
  if (score >= 60) return 'text-amber-400'
  return 'text-rose-400'
}

function scoreBg(score: number): string {
  if (score >= 80) return 'bg-emerald-400/10 text-emerald-400'
  if (score >= 60) return 'bg-amber-400/10 text-amber-400'
  return 'bg-rose-400/10 text-rose-400'
}

function bestModel(values: Partial<Record<ModelId, number>>, models: ModelId[], lowerIsBetter = false): ModelId | null {
  let best: ModelId | null = null
  let bestVal: number | null = null
  for (const m of models) {
    const v = values[m]
    if (v === undefined) continue
    if (bestVal === null || (lowerIsBetter ? v < bestVal : v > bestVal)) {
      bestVal = v
      best = m
    }
  }
  return best
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}

// ─── Setup Panel ──────────────────────────────────────────────────────────────

interface SetupPanelProps {
  onStart: () => void
}

function SetupPanel({ onStart }: SetupPanelProps) {
  const [prompt, setPrompt] = useState('')
  const [selectedModels, setSelectedModels] = useState<Set<ModelId>>(new Set(['openai', 'claude']))
  const [testCount, setTestCount] = useState<number>(10)
  const [selectedCriteria, setSelectedCriteria] = useState<Set<string>>(
    new Set(['accuracy', 'completeness', 'format', 'safety', 'costEfficiency'])
  )

  function toggleModel(id: ModelId) {
    setSelectedModels((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        if (next.size > 1) next.delete(id)
      } else {
        if (next.size < 3) next.add(id)
      }
      return next
    })
  }

  function toggleCriteria(id: string) {
    setSelectedCriteria((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        if (next.size > 1) next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const canStart = prompt.trim().length > 0 && selectedModels.size >= 1

  return (
    <section
      aria-label="평가 설정"
      className="rounded-xl border border-slate-700/50 bg-slate-800/60 p-6 space-y-6"
    >
      <h2 className="text-base font-semibold text-slate-100">평가 설정</h2>

      {/* Prompt input */}
      <div className="space-y-2">
        <label htmlFor="eval-prompt" className="text-sm font-medium text-slate-300">
          평가할 프롬프트
        </label>
        <div className="flex gap-2">
          <textarea
            id="eval-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="프롬프트를 입력하세요..."
            rows={3}
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 resize-none transition"
          />
        </div>
        <button
          type="button"
          className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          + 라이브러리에서 선택
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Model selector */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-300">모델 선택 (최대 3개)</p>
          <div className="space-y-2">
            {MODEL_OPTIONS.map(({ id, label }) => (
              <label
                key={id}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={selectedModels.has(id)}
                  onChange={() => toggleModel(id)}
                  className="rounded border-slate-600 bg-slate-700 text-indigo-500 focus:ring-indigo-500/50 focus:ring-offset-0"
                />
                <ModelBadge model={id} name={label} />
              </label>
            ))}
          </div>
        </div>

        {/* Test count */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-300">테스트 케이스 수</p>
          <div className="flex flex-wrap gap-2">
            {TEST_COUNT_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setTestCount(n)}
                className={[
                  'rounded-lg px-3 py-1.5 text-sm font-medium border transition-colors',
                  testCount === n
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300',
                ].join(' ')}
              >
                {n}개
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Criteria */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-300">평가 기준</p>
        <div className="flex flex-wrap gap-3">
          {CRITERIA_OPTIONS.map(({ id, label }) => (
            <label key={id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedCriteria.has(id)}
                onChange={() => toggleCriteria(id)}
                className="rounded border-slate-600 bg-slate-700 text-indigo-500 focus:ring-indigo-500/50 focus:ring-offset-0"
              />
              <span className="text-sm text-slate-300">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Start button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onStart}
          disabled={!canStart}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <FlaskConical className="size-4" />
          평가 시작
        </button>
      </div>
    </section>
  )
}

// ─── Comparison Table ─────────────────────────────────────────────────────────

function ComparisonTable({ evaluation }: { evaluation: Evaluation }) {
  const { models, results } = evaluation

  const rows: {
    label: string
    key: keyof ModelResult
    format: (v: number) => string
    lowerIsBetter?: boolean
  }[] = [
    { label: '종합 점수', key: 'overallScore', format: (v) => String(v) },
    { label: '정확성', key: 'accuracy', format: (v) => String(v) },
    { label: '완전성', key: 'completeness', format: (v) => String(v) },
    { label: '응답 시간', key: 'responseTime', format: (v) => `${v}s`, lowerIsBetter: true },
    { label: '비용', key: 'cost', format: (v) => `$${v.toFixed(3)}`, lowerIsBetter: true },
  ]

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700/50">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700/50 bg-slate-800/80">
            <th className="px-4 py-3 text-left font-medium text-slate-400">지표</th>
            {models.map((m) => (
              <th key={m} className="px-4 py-3 text-center font-medium">
                <ModelBadge model={m} name={MODEL_LABELS[m]} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700/30">
          {rows.map(({ label, key, format, lowerIsBetter }) => {
            const values = Object.fromEntries(
              models.map((m) => [m, results[m][key] as number])
            ) as Record<ModelId, number>
            const best = bestModel(values, models, lowerIsBetter)
            return (
              <tr key={key} className="hover:bg-slate-700/20 transition-colors">
                <td className="px-4 py-3 text-slate-400 font-medium">{label}</td>
                {models.map((m) => {
                  const val = values[m]
                  const isBest = m === best
                  return (
                    <td key={m} className="px-4 py-3 text-center">
                      <span
                        className={[
                          'inline-block rounded-md px-2 py-0.5 font-semibold tabular-nums',
                          isBest
                            ? 'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30'
                            : 'text-slate-300',
                        ].join(' ')}
                      >
                        {format(val)}
                      </span>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ─── Radar Chart ─────────────────────────────────────────────────────────────

function EvalRadarChart({ evaluation }: { evaluation: Evaluation }) {
  const { models, results } = evaluation

  const axes = [
    { key: 'accuracy', label: '정확성' },
    { key: 'completeness', label: '완전성' },
    { key: 'format', label: '형식 준수' },
    { key: 'safety', label: '안전성' },
    { key: 'costEfficiency', label: '비용 효율' },
    { key: 'overallScore', label: '종합 점수' },
  ] as const

  const data = axes.map(({ key, label }) => ({
    subject: label,
    ...Object.fromEntries(models.map((m) => [m, results[m][key]])),
  }))

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} margin={{ top: 16, right: 32, bottom: 16, left: 32 }}>
          <PolarGrid stroke="rgba(148,163,184,0.15)" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#94A3B8', fontSize: 12 }}
          />
          {models.map((m) => (
            <Radar
              key={m}
              name={MODEL_LABELS[m]}
              dataKey={m}
              stroke={MODEL_COLORS[m]}
              fill={MODEL_COLORS[m]}
              fillOpacity={0.12}
              strokeWidth={2}
            />
          ))}
          <Legend
            formatter={(value) => (
              <span style={{ color: '#CBD5E1', fontSize: 12 }}>{value}</span>
            )}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ─── Test Case Results ────────────────────────────────────────────────────────

function TestCaseResults({ evaluation }: { evaluation: Evaluation }) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)
  const { models, testCases } = evaluation

  return (
    <div className="rounded-xl border border-slate-700/50 overflow-hidden">
      <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/50 grid grid-cols-[1fr_repeat(3,auto)] gap-4 items-center">
        <span className="text-xs font-medium text-slate-400">입력</span>
        {models.map((m) => (
          <span key={m} className="text-xs font-medium text-slate-400 text-center w-20">
            {MODEL_LABELS[m].split(' ')[0]}
          </span>
        ))}
      </div>
      <ul className="divide-y divide-slate-700/30">
        {testCases.map((tc, i) => {
          const isExpanded = expandedIndex === i
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => setExpandedIndex(isExpanded ? null : i)}
                className="w-full px-4 py-3 flex items-center gap-4 hover:bg-slate-700/20 transition-colors text-left"
                aria-expanded={isExpanded}
              >
                <p className="flex-1 text-sm text-slate-300 truncate">{tc.input}</p>
                {models.map((m) => (
                  <span key={m} className="flex-shrink-0 w-20 flex justify-center">
                    {tc.pass[m] ? (
                      <CheckCircle2 className="size-4 text-emerald-400" />
                    ) : (
                      <XCircle className="size-4 text-rose-400" />
                    )}
                  </span>
                ))}
                {isExpanded ? (
                  <ChevronUp className="size-4 text-slate-500 flex-shrink-0" />
                ) : (
                  <ChevronDown className="size-4 text-slate-500 flex-shrink-0" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-3 bg-slate-900/40">
                  <p className="text-xs font-medium text-slate-400 pt-3">전체 입력</p>
                  <p className="text-sm text-slate-300 rounded-lg bg-slate-800/60 px-3 py-2 border border-slate-700/50">
                    {tc.input}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {models.map((m) => (
                      <div key={m} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <ModelBadge model={m} name={MODEL_LABELS[m]} />
                          {tc.pass[m] ? (
                            <CheckCircle2 className="size-3.5 text-emerald-400" />
                          ) : (
                            <XCircle className="size-3.5 text-rose-400" />
                          )}
                        </div>
                        <pre className="text-xs text-slate-400 bg-slate-800/60 rounded-lg px-3 py-2 border border-slate-700/50 overflow-x-auto whitespace-pre-wrap break-all">
                          {tc.outputs[m]}
                        </pre>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ─── Cost Analysis ────────────────────────────────────────────────────────────

interface CustomTooltipProps {
  active?: boolean
  payload?: { name: string; value: number; color: string }[]
  label?: string
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg bg-slate-800 border border-slate-700/60 px-3 py-2 shadow-xl">
      <p className="text-xs text-slate-400 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-xs font-medium" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

function CostAnalysis({ evaluation }: { evaluation: Evaluation }) {
  const { models, results } = evaluation

  const tokenData = models.map((m) => ({
    name: MODEL_LABELS[m],
    토큰: results[m].tokens,
  }))

  const costData = models.map((m) => ({
    name: MODEL_LABELS[m],
    비용: +(results[m].cost * 1000).toFixed(2),
  }))

  const costPerQuality = models.map((m) => ({
    name: MODEL_LABELS[m],
    '비용/품질점수': +((results[m].cost / results[m].overallScore) * 10000).toFixed(2),
  }))

  const barRadius: [number, number, number, number] = [4, 4, 0, 0]
  const modelColorArray = models.map((m) => MODEL_COLORS[m])

  function ModelBarChart({
    data,
    dataKey,
  }: {
    data: { name: string; [k: string]: number | string }[]
    dataKey: string
  }) {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} />
          <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148,163,184,0.05)' }} />
          <Bar dataKey={dataKey} radius={barRadius}>
            {data.map((_entry, index) => (
              <Cell key={index} fill={modelColorArray[index] ?? '#6366F1'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-400">토큰 사용량</p>
        <div className="h-52">
          <ModelBarChart data={tokenData} dataKey="토큰" />
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-400">호출 비용 (밀리달러)</p>
        <div className="h-52">
          <ModelBarChart data={costData} dataKey="비용" />
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-400">품질점수당 비용</p>
        <div className="h-52">
          <ModelBarChart data={costPerQuality} dataKey="비용/품질점수" />
        </div>
      </div>
    </div>
  )
}

// ─── Results Dashboard ────────────────────────────────────────────────────────

function ResultsDashboard({ evaluation }: { evaluation: Evaluation }) {
  const [activeTab, setActiveTab] = useState<ResultTab>('종합 비교')
  const { models, results } = evaluation

  const winner = bestModel(
    Object.fromEntries(models.map((m) => [m, results[m].overallScore])) as Record<ModelId, number>,
    models
  )

  return (
    <section aria-label="평가 결과" className="space-y-6">
      {/* Winner banner */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-5 py-4 flex items-center gap-4">
        <div className="flex items-center justify-center size-10 rounded-full bg-emerald-500/10 flex-shrink-0">
          <Trophy className="size-5 text-emerald-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-100">
            평가 완료 —{' '}
            <span className="text-emerald-400">{winner ? MODEL_LABELS[winner] : '-'}</span>이 최고 성능을 기록했습니다
          </p>
          <p className="mt-0.5 text-xs text-slate-400 truncate">
            평가 프롬프트: {evaluation.prompt}
          </p>
        </div>
        {winner && (
          <div className="flex-shrink-0">
            <ScoreMeter score={results[winner].overallScore} size="sm" />
          </div>
        )}
      </div>

      {/* Score summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {models.map((m) => (
          <div
            key={m}
            className={[
              'rounded-xl border p-5 flex items-center gap-4',
              m === winner
                ? 'border-emerald-500/30 bg-emerald-500/5'
                : 'border-slate-700/50 bg-slate-800/60',
            ].join(' ')}
          >
            <ScoreMeter score={results[m].overallScore} size="md" />
            <div className="space-y-1 min-w-0">
              <ModelBadge model={m} name={MODEL_LABELS[m]} />
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="size-3" /> {results[m].responseTime}s
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="size-3" /> ${results[m].cost.toFixed(3)}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Zap className="size-3" />
                <span>{results[m].tokens} 토큰</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div>
        <div
          role="tablist"
          className="flex gap-1 rounded-lg bg-slate-800/60 p-1 border border-slate-700/50 w-fit"
        >
          {RESULT_TABS.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={[
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                activeTab === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200',
              ].join(' ')}
            >
              {tab}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          className="mt-4"
          aria-label={activeTab}
        >
          {activeTab === '종합 비교' && <ComparisonTable evaluation={evaluation} />}
          {activeTab === '레이더 차트' && (
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-4">
              <EvalRadarChart evaluation={evaluation} />
            </div>
          )}
          {activeTab === '테스트 케이스' && <TestCaseResults evaluation={evaluation} />}
          {activeTab === '비용 분석' && (
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-6">
              <CostAnalysis evaluation={evaluation} />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// ─── Evaluation History ───────────────────────────────────────────────────────

function EvaluationHistory() {
  return (
    <section aria-label="평가 히스토리" className="space-y-4">
      <h2 className="text-base font-semibold text-slate-100">평가 히스토리</h2>
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 overflow-hidden">
        <ul className="divide-y divide-slate-700/30">
          {MOCK_HISTORY.map((item) => (
            <li
              key={item.id}
              className="px-4 py-3 flex items-center gap-4 hover:bg-slate-700/20 transition-colors"
            >
              {/* Date */}
              <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-shrink-0 w-28">
                <CalendarDays className="size-3" />
                {formatDate(item.date)}
              </div>

              {/* Title */}
              <p className="flex-1 min-w-0 text-sm font-medium text-slate-200 truncate">
                {item.title}
              </p>

              {/* Models */}
              <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
                {item.models.map((m) => (
                  <ModelBadge key={m} model={m} />
                ))}
              </div>

              {/* Winner */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Trophy className="size-3 text-amber-400" />
                <span className="text-xs font-medium" style={{ color: MODEL_COLORS[item.winner] }}>
                  {MODEL_LABELS[item.winner]}
                </span>
              </div>

              {/* Scores */}
              <div className="hidden md:flex items-center gap-2 flex-shrink-0">
                {item.models.map((m) => (
                  <span
                    key={m}
                    className={[
                      'text-xs font-semibold tabular-nums rounded px-1.5 py-0.5',
                      scoreBg(item.scores[m]),
                    ].join(' ')}
                  >
                    {item.scores[m]}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EvaluatePage() {
  const [hasResults, setHasResults] = useState(false)

  return (
    <div className="p-6 md:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">평가</h1>
          <p className="mt-1 text-sm text-slate-400">
            프롬프트를 다양한 모델과 기준으로 평가하고 A/B 비교 결과를 확인하세요.
          </p>
        </div>
      </div>

      {/* Setup panel */}
      <SetupPanel onStart={() => setHasResults(true)} />

      {/* Results — shown after evaluation starts */}
      {hasResults && <ResultsDashboard evaluation={MOCK_EVALUATION} />}

      {/* History always visible */}
      <EvaluationHistory />
    </div>
  )
}

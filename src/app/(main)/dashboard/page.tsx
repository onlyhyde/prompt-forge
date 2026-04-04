'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  FileText,
  BarChart3,
  Lightbulb,
  Shield,
  TrendingUp,
  X,
  PenSquare,
  BookOpen,
  Library,
  ChevronRight,
  Zap,
  Lock,
  AlignLeft,
  GraduationCap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScoreMeter } from '@/components/primitives/score-meter'
import { ModelBadge } from '@/components/primitives/model-badge'
import { TechniqueTag } from '@/components/primitives/technique-tag'
import { LevelIndicator } from '@/components/primitives/level-indicator'

// ─── Static data ──────────────────────────────────────────────────────────────

const TIPS: string[] = [
  '구체적인 출력 형식(JSON, 마크다운 등)을 명시하면 일관된 결과를 얻을 수 있습니다.',
  'Chain-of-Thought 기법은 복잡한 추론 작업에서 정확도를 크게 향상시킵니다.',
  '프롬프트에 역할(Role)을 부여하면 모델이 더 전문적인 응답을 생성합니다.',
  '사용자 입력을 XML 태그로 감싸면 Prompt Injection 공격을 방지할 수 있습니다.',
  'Few-Shot 예시는 3–5개가 적정합니다. 너무 많으면 오히려 성능이 저하될 수 있습니다.',
]

interface StatCard {
  label: string
  value: string
  icon: React.ElementType
  iconBg: string
  iconColor: string
  trend: string
  trendUp: boolean
  showMeter?: boolean
  meterScore?: number
}

const STAT_CARDS: StatCard[] = [
  {
    label: '총 프롬프트',
    value: '24개',
    icon: FileText,
    iconBg: 'bg-indigo-500/10',
    iconColor: 'text-indigo-400',
    trend: '+3 이번 주',
    trendUp: true,
  },
  {
    label: '평균 품질 점수',
    value: '72점',
    icon: BarChart3,
    iconBg: 'bg-cyan-500/10',
    iconColor: 'text-cyan-400',
    trend: '+5점 지난달 대비',
    trendUp: true,
    showMeter: true,
    meterScore: 72,
  },
  {
    label: '사용한 기법',
    value: '8가지',
    icon: Lightbulb,
    iconBg: 'bg-amber-500/10',
    iconColor: 'text-amber-400',
    trend: '+2 이번 달',
    trendUp: true,
  },
  {
    label: '보안 스캔',
    value: '12회',
    icon: Shield,
    iconBg: 'bg-rose-500/10',
    iconColor: 'text-rose-400',
    trend: '위협 없음',
    trendUp: true,
  },
]

type ModelId = 'claude' | 'openai' | 'gemini'
type TechniqueCategory = 'reasoning' | 'generation' | 'retrieval' | 'security' | 'agent'

interface RecentPrompt {
  title: string
  score: number
  model: ModelId
  technique: string
  techniqueCategory: TechniqueCategory
  date: string
}

const RECENT_PROMPTS: RecentPrompt[] = [
  { title: '고객 리뷰 감정 분석', score: 85, model: 'claude', technique: 'few-shot', techniqueCategory: 'generation', date: '2시간 전' },
  { title: '기술 문서 요약', score: 72, model: 'openai', technique: 'chain-of-thought', techniqueCategory: 'reasoning', date: '5시간 전' },
  { title: '코드 리뷰 자동화', score: 91, model: 'openai', technique: 'zero-shot', techniqueCategory: 'generation', date: '1일 전' },
  { title: '이메일 자동 응답', score: 65, model: 'gemini', technique: 'few-shot', techniqueCategory: 'generation', date: '2일 전' },
  { title: '데이터 추출 파이프라인', score: 78, model: 'claude', technique: 'react', techniqueCategory: 'agent', date: '3일 전' },
]

interface Recommendation {
  icon: React.ElementType
  iconBg: string
  iconColor: string
  title: string
  description: string
}

const AI_RECOMMENDATIONS: Recommendation[] = [
  {
    icon: Zap,
    iconBg: 'bg-violet-500/10',
    iconColor: 'text-violet-400',
    title: 'Chain-of-Thought 기법을 활용해보세요',
    description: '복잡한 추론 작업에서 정확도가 평균 30% 향상됩니다.',
  },
  {
    icon: AlignLeft,
    iconBg: 'bg-cyan-500/10',
    iconColor: 'text-cyan-400',
    title: '프롬프트에 출력 형식을 지정하세요',
    description: 'JSON이나 마크다운 형식을 명시하면 일관된 결과를 얻을 수 있습니다.',
  },
  {
    icon: Lock,
    iconBg: 'bg-rose-500/10',
    iconColor: 'text-rose-400',
    title: '보안 래핑을 적용하세요',
    description: '사용자 입력을 XML 태그로 감싸면 Injection 공격을 방지할 수 있습니다.',
  },
]

// ─── Welcome Banner ────────────────────────────────────────────────────────────

const BANNER_DISMISS_KEY = 'pf:banner:dismissed'

function WelcomeBanner() {
  const [visible, setVisible] = useState(false)
  const [tipIndex] = useState(() => Math.floor(Math.random() * TIPS.length))

  useEffect(() => {
    const dismissed = localStorage.getItem(BANNER_DISMISS_KEY)
    if (!dismissed) setVisible(true)
  }, [])

  function dismiss() {
    localStorage.setItem(BANNER_DISMISS_KEY, '1')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="banner"
      className="relative rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-5 py-4 flex items-start gap-4"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-100">
          안녕하세요! PromptForge에 오신 것을 환영합니다 👋
        </p>
        <p className="mt-1 text-xs text-slate-400 leading-relaxed">
          <span className="font-medium text-indigo-400">오늘의 팁:</span>{' '}
          {TIPS[tipIndex]}
        </p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="배너 닫기"
        className="flex-shrink-0 flex items-center justify-center size-6 rounded-md text-slate-500 hover:text-slate-300 hover:bg-slate-700/60 transition-colors"
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}

// ─── Stat Cards ────────────────────────────────────────────────────────────────

function StatCards() {
  return (
    <section aria-label="통계 요약">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ label, value, icon: Icon, iconBg, iconColor, trend, trendUp, showMeter, meterScore }) => (
          <div
            key={label}
            className="rounded-xl bg-slate-800/60 border border-slate-700/50 p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{label}</span>
              <div className={`flex items-center justify-center size-8 rounded-lg ${iconBg}`}>
                <Icon className={`size-4 ${iconColor}`} />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <p className="text-3xl font-bold text-slate-100 leading-none">{value}</p>
              {showMeter && meterScore !== undefined && (
                <ScoreMeter score={meterScore} size="sm" />
              )}
            </div>

            <div className="flex items-center gap-1">
              {trendUp && <TrendingUp className="size-3 text-emerald-400 flex-shrink-0" />}
              <span className="text-xs text-slate-500">{trend}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── Recent Prompts ────────────────────────────────────────────────────────────

function RecentPrompts() {
  return (
    <section aria-label="최근 프롬프트" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-100">최근 프롬프트</h2>
        <Link
          href="/library"
          className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-0.5"
        >
          전체 보기
          <ChevronRight className="size-3" />
        </Link>
      </div>

      <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 overflow-hidden">
        <ul role="list" className="divide-y divide-slate-700/40">
          {RECENT_PROMPTS.map((prompt) => (
            <li key={prompt.title} className="px-4 py-3 flex items-center gap-3 hover:bg-slate-700/20 transition-colors">
              {/* Score */}
              <ScoreMeter score={prompt.score} size="sm" className="flex-shrink-0" />

              {/* Title */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-100 truncate">{prompt.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{prompt.date}</p>
              </div>

              {/* Badges — hidden on smallest screens */}
              <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                <ModelBadge model={prompt.model} />
                <TechniqueTag name={prompt.technique} category={prompt.techniqueCategory} />
              </div>

              {/* Edit link */}
              <Link
                href="/editor"
                className="flex-shrink-0 text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
                aria-label={`${prompt.title} 편집`}
              >
                편집
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ─── AI Recommendations ────────────────────────────────────────────────────────

function AIRecommendations() {
  return (
    <section aria-label="AI 추천" className="flex flex-col gap-4">
      <h2 className="text-base font-semibold text-slate-100">AI 추천</h2>

      <div className="flex flex-col gap-3">
        {AI_RECOMMENDATIONS.map(({ icon: Icon, iconBg, iconColor, title, description }) => (
          <div
            key={title}
            className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-4 flex items-start gap-3"
          >
            <div className={`flex-shrink-0 flex items-center justify-center size-8 rounded-lg ${iconBg}`}>
              <Icon className={`size-4 ${iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-100">{title}</p>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{description}</p>
            </div>
            <Link href="/editor" className="flex-shrink-0">
              <Button variant="outline" size="xs">
                적용하기
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── Learning Progress ─────────────────────────────────────────────────────────

function LearningProgress() {
  return (
    <section
      aria-label="학습 진행도"
      className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GraduationCap className="size-4 text-emerald-400" />
          <h2 className="text-base font-semibold text-slate-100">학습 진행도</h2>
        </div>
        <Link
          href="/learn"
          className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-0.5"
        >
          계속 학습하기
          <ChevronRight className="size-3" />
        </Link>
      </div>

      <LevelIndicator level={1} progress={30} showLabel />
    </section>
  )
}

// ─── Quick Actions ─────────────────────────────────────────────────────────────

function QuickActions() {
  const actions = [
    { label: '새 프롬프트', href: '/editor', icon: PenSquare, variant: 'default' as const },
    { label: '프롬프트 라이브러리', href: '/library', icon: Library, variant: 'outline' as const },
    { label: '학습하기', href: '/learn', icon: BookOpen, variant: 'outline' as const },
  ]

  return (
    <div className="flex flex-wrap gap-2" role="navigation" aria-label="빠른 실행">
      {actions.map(({ label, href, icon: Icon, variant }) => (
        <Link key={href} href={href}>
          <Button variant={variant} size="sm" className="gap-1.5">
            <Icon className="size-3.5" />
            {label}
          </Button>
        </Link>
      ))}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">대시보드</h1>
          <p className="mt-1 text-sm text-slate-400">
            프롬프트 작성 현황과 학습 진행도를 확인하세요.
          </p>
        </div>
        <QuickActions />
      </div>

      {/* Dismissible welcome banner */}
      <WelcomeBanner />

      {/* Stats row */}
      <StatCards />

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent prompts — wider column */}
        <div className="lg:col-span-3">
          <RecentPrompts />
        </div>

        {/* Right column: recommendations + learning */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <AIRecommendations />
          <LearningProgress />
        </div>
      </div>
    </div>
  )
}

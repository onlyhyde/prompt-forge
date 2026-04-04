'use client'

import React, { useState } from 'react'
import {
  User,
  CreditCard,
  BarChart2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Crown,
  Zap,
  Users,
  Building2,
  TrendingUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_USER = {
  name: '김지수',
  email: 'jisu@example.com',
  plan: 'free' as 'free' | 'pro' | 'team' | 'enterprise',
  image: null as string | null,
  usage: {
    today: 3,
    limit: 10,
    history: [5, 8, 3, 7, 6, 4, 3], // last 7 days (oldest → newest)
    breakdown: { analyze: 2, generate: 1, evaluate: 0 },
  },
}

const PLAN_META = {
  free: { label: 'Free', color: 'text-slate-400', bg: 'bg-slate-700/50', border: 'border-slate-600/50', icon: null },
  pro: { label: 'Pro', color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', icon: Crown },
  team: { label: 'Team', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/30', icon: Users },
  enterprise: { label: 'Enterprise', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: Building2 },
}

const PLAN_FEATURES = [
  {
    id: 'free',
    name: 'Free',
    price: '무료',
    icon: null,
    iconColor: '',
    features: ['하루 10회 분석', '5가지 프롬프트 기법', '1개 AI 모델', '기본 학습 콘텐츠'],
    cta: null,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₩19,900/월',
    icon: Crown,
    iconColor: 'text-indigo-400',
    features: ['무제한 분석', '18가지 프롬프트 기법', '3개 AI 모델', '전체 학습 콘텐츠', '우선 지원'],
    cta: 'pro',
  },
  {
    id: 'team',
    name: 'Team',
    price: '₩49,900/월',
    icon: Users,
    iconColor: 'text-violet-400',
    features: ['Pro 플랜 모든 기능', '팀 협업 기능', '공유 프롬프트 라이브러리', '팀 분석 대시보드', '전용 지원'],
    cta: 'team',
  },
]

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  title,
  icon: Icon,
  children,
  className = '',
}: {
  title: string
  icon: React.ElementType
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-xl border border-slate-700/50 bg-slate-800/40 overflow-hidden ${className}`}>
      <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-700/50">
        <Icon className="size-4 text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </section>
  )
}

// ─── Plan badge ───────────────────────────────────────────────────────────────

function PlanBadge({ plan }: { plan: keyof typeof PLAN_META }) {
  const meta = PLAN_META[plan]
  const Icon = meta.icon
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.bg} ${meta.border} ${meta.color}`}
    >
      {Icon && <Icon className="size-3" />}
      {meta.label}
    </span>
  )
}

// ─── Profile section ──────────────────────────────────────────────────────────

function ProfileSection() {
  const user = MOCK_USER
  const initials = user.name
    .split('')
    .slice(0, 2)
    .join('')

  return (
    <Section title="프로필" icon={User}>
      <div className="flex items-start gap-5">
        {/* Avatar */}
        <div className="flex-shrink-0 size-16 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt={user.name} className="size-16 rounded-full object-cover" />
          ) : (
            <span className="text-lg font-bold text-indigo-300">{initials}</span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 space-y-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">이름</label>
            <input
              type="text"
              defaultValue={user.name}
              className="w-full rounded-lg bg-slate-700/50 border border-slate-600/50 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-colors"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">이메일</label>
            <input
              type="email"
              defaultValue={user.email}
              disabled
              className="w-full rounded-lg bg-slate-700/30 border border-slate-700/50 px-3 py-2 text-sm text-slate-400 cursor-not-allowed"
            />
          </div>
          <Button size="sm" variant="outline" className="mt-1">
            변경사항 저장
          </Button>
        </div>
      </div>
    </Section>
  )
}

// ─── Subscription section ─────────────────────────────────────────────────────

function SubscriptionSection() {
  const user = MOCK_USER
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null)

  async function handleUpgrade(planId: string) {
    setLoadingPlan(planId)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        console.error('Checkout failed:', data)
      }
    } catch (err) {
      console.error('Checkout error:', err)
    } finally {
      setLoadingPlan(null)
    }
  }

  async function handleManageBilling() {
    try {
      const res = await fetch('/api/billing-portal', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } catch (err) {
      console.error('Billing portal error:', err)
    }
  }

  return (
    <Section title="구독" icon={CreditCard}>
      {/* Current plan row */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs text-slate-400 mb-1">현재 플랜</p>
          <div className="flex items-center gap-2">
            <PlanBadge plan={user.plan} />
            {user.plan === 'free' && (
              <span className="text-xs text-slate-500">무료 플랜 이용 중</span>
            )}
          </div>
        </div>
        {user.plan !== 'free' && (
          <Button size="sm" variant="outline" onClick={handleManageBilling}>
            구독 관리
            <ChevronRight className="size-3" />
          </Button>
        )}
      </div>

      {/* Plan comparison cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {PLAN_FEATURES.map((plan) => {
          const isCurrent = plan.id === user.plan
          const PlanIcon = plan.icon

          return (
            <div
              key={plan.id}
              className={`relative rounded-xl border p-4 flex flex-col gap-3 transition-colors ${
                isCurrent
                  ? 'border-indigo-500/40 bg-indigo-500/5'
                  : 'border-slate-700/50 bg-slate-800/30'
              }`}
            >
              {isCurrent && (
                <span className="absolute top-3 right-3 text-[10px] font-semibold text-indigo-400 bg-indigo-500/15 border border-indigo-500/25 px-1.5 py-0.5 rounded-full">
                  현재
                </span>
              )}

              <div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  {PlanIcon && <PlanIcon className={`size-3.5 ${plan.iconColor}`} />}
                  <p className="text-sm font-semibold text-slate-100">{plan.name}</p>
                </div>
                <p className="text-xs text-slate-400">{plan.price}</p>
              </div>

              <ul className="flex flex-col gap-1.5 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-1.5 text-xs text-slate-400">
                    <CheckCircle2 className="size-3 text-emerald-400 flex-shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              {plan.cta && !isCurrent && (
                <Button
                  size="sm"
                  variant="default"
                  className="w-full mt-2"
                  disabled={loadingPlan === plan.cta}
                  onClick={() => handleUpgrade(plan.cta!)}
                >
                  {loadingPlan === plan.cta ? '처리 중...' : '업그레이드'}
                  {loadingPlan !== plan.cta && <Zap className="size-3" />}
                </Button>
              )}
            </div>
          )
        })}
      </div>

      {/* Free user CTA */}
      {user.plan === 'free' && (
        <div className="mt-5 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 flex items-start gap-3">
          <TrendingUp className="size-4 text-indigo-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-100">더 많은 기능이 필요하신가요?</p>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              Pro 플랜으로 업그레이드하면 무제한 분석, 18가지 기법, 3개 AI 모델을 이용할 수 있습니다.
            </p>
          </div>
          <Button
            size="sm"
            variant="default"
            disabled={loadingPlan === 'pro'}
            onClick={() => handleUpgrade('pro')}
          >
            {loadingPlan === 'pro' ? '처리 중...' : '업그레이드'}
          </Button>
        </div>
      )}
    </Section>
  )
}

// ─── Usage section ────────────────────────────────────────────────────────────

const DAY_LABELS = ['7일 전', '6일 전', '5일 전', '4일 전', '3일 전', '2일 전', '오늘']

function UsageSection() {
  const { usage, plan } = MOCK_USER
  const chartData = usage.history.map((total, i) => ({
    day: DAY_LABELS[i],
    total,
  }))

  const usagePct = plan === 'free' ? Math.round((usage.today / usage.limit) * 100) : null
  const breakdownItems = [
    { label: '분석', value: usage.breakdown.analyze, color: 'bg-indigo-500' },
    { label: '생성', value: usage.breakdown.generate, color: 'bg-violet-500' },
    { label: '평가', value: usage.breakdown.evaluate, color: 'bg-cyan-500' },
  ]

  return (
    <Section title="사용량" icon={BarChart2}>
      <div className="space-y-6">
        {/* Today */}
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <p className="text-xs text-slate-400">오늘 사용량</p>
            <p className="text-xs text-slate-400">
              {plan === 'free' ? `${usage.today} / ${usage.limit}회` : `${usage.today}회`}
            </p>
          </div>
          {usagePct !== null && (
            <div className="h-2 rounded-full bg-slate-700/60 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  usagePct >= 90
                    ? 'bg-rose-500'
                    : usagePct >= 70
                    ? 'bg-amber-500'
                    : 'bg-indigo-500'
                }`}
                style={{ width: `${Math.min(usagePct, 100)}%` }}
              />
            </div>
          )}
          {plan === 'free' && usagePct !== null && usagePct >= 80 && (
            <p className="text-xs text-amber-400 mt-1.5 flex items-center gap-1">
              <AlertTriangle className="size-3" />
              일일 한도의 {usagePct}%를 사용했습니다
            </p>
          )}
        </div>

        {/* API breakdown */}
        <div>
          <p className="text-xs text-slate-400 mb-3">오늘 API 호출 분류</p>
          <div className="flex gap-4">
            {breakdownItems.map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className={`size-2 rounded-full flex-shrink-0 ${color}`} />
                <span className="text-xs text-slate-400">{label}</span>
                <span className="text-xs font-semibold text-slate-100">{value}회</span>
              </div>
            ))}
          </div>
        </div>

        {/* 7-day chart */}
        <div>
          <p className="text-xs text-slate-400 mb-3">최근 7일 사용량</p>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={16}>
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  width={24}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(99,102,241,0.08)' }}
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid rgba(100,116,139,0.3)',
                    borderRadius: 8,
                    fontSize: 12,
                    color: '#e2e8f0',
                  }}
                  formatter={(v) => [`${v}회`, '사용량']}
                />
                <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Section>
  )
}

// ─── Delete account dialog ────────────────────────────────────────────────────

function DeleteAccountDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [confirm, setConfirm] = useState('')
  const canDelete = confirm === '삭제'

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-md rounded-xl border border-rose-500/30 bg-slate-900 shadow-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-10 rounded-xl bg-rose-500/15 border border-rose-500/25">
            <AlertTriangle className="size-5 text-rose-400" />
          </div>
          <div>
            <h3 id="delete-dialog-title" className="text-sm font-semibold text-slate-100">
              계정 삭제
            </h3>
            <p className="text-xs text-slate-400">이 작업은 되돌릴 수 없습니다</p>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          계정을 삭제하면 모든 프롬프트, 분석 기록, 학습 진행도가 영구적으로 삭제됩니다.
          유료 구독이 있는 경우 즉시 해지됩니다.
        </p>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">
            확인을 위해 <span className="font-semibold text-rose-400">삭제</span>를 입력하세요
          </label>
          <input
            type="text"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="삭제"
            className="w-full rounded-lg bg-slate-800 border border-slate-700/50 px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500/50 focus:ring-1 focus:ring-rose-500/25 transition-colors"
          />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="outline" size="sm" onClick={onClose}>
            취소
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={!canDelete}
            onClick={() => {
              // TODO: Call DELETE /api/account
              console.log('Account deletion confirmed')
              onClose()
            }}
          >
            <Trash2 className="size-3.5" />
            계정 삭제
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Danger zone ──────────────────────────────────────────────────────────────

function DangerZone() {
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <>
      <section className="rounded-xl border border-rose-500/25 bg-rose-500/5 overflow-hidden">
        <div className="flex items-center gap-2.5 px-6 py-4 border-b border-rose-500/20">
          <AlertTriangle className="size-4 text-rose-400" />
          <h2 className="text-sm font-semibold text-rose-300">위험 구역</h2>
        </div>
        <div className="p-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-100">계정 삭제</p>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              계정과 모든 데이터를 영구적으로 삭제합니다. 이 작업은 되돌릴 수 없습니다.
            </p>
          </div>
          <Button
            variant="destructive"
            size="sm"
            className="flex-shrink-0"
            onClick={() => setDialogOpen(true)}
          >
            <Trash2 className="size-3.5" />
            계정 삭제
          </Button>
        </div>
      </section>

      <DeleteAccountDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">설정</h1>
        <p className="mt-1 text-sm text-slate-400">
          계정 정보, 구독, 사용량을 관리하세요.
        </p>
      </div>

      {/* Sections */}
      <ProfileSection />
      <SubscriptionSection />
      <UsageSection />
      <DangerZone />
    </div>
  )
}

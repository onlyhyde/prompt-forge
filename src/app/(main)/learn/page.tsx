import { Lock, CheckCircle2, Circle } from 'lucide-react'

const levels = [
  {
    level: 1,
    title: '프롬프팅 기초',
    description: '명확한 지시, 맥락 제공, 역할 부여의 기본 원칙을 학습합니다.',
    status: 'available',
    lessons: 8,
  },
  {
    level: 2,
    title: '중급 기법',
    description: 'Chain-of-Thought, Few-shot, Zero-shot 프롬프팅을 익힙니다.',
    status: 'locked',
    lessons: 10,
  },
  {
    level: 3,
    title: '고급 패턴',
    description: 'Tree-of-Thought, ReAct 패턴 등 복합 기법을 다룹니다.',
    status: 'locked',
    lessons: 12,
  },
  {
    level: 4,
    title: '도메인 특화',
    description: '코딩, 글쓰기, 분석 등 분야별 최적 프롬프트 전략을 학습합니다.',
    status: 'locked',
    lessons: 9,
  },
  {
    level: 5,
    title: '에이전트 설계',
    description: 'AI 에이전트를 위한 시스템 프롬프트 설계와 멀티-스텝 추론을 학습합니다.',
    status: 'locked',
    lessons: 11,
  },
] as const

type LevelStatus = 'available' | 'completed' | 'locked'

function LevelIcon({ status }: { status: LevelStatus }) {
  if (status === 'completed') {
    return <CheckCircle2 className="size-6 text-indigo-400 shrink-0" />
  }
  if (status === 'locked') {
    return <Lock className="size-5 text-slate-600 shrink-0" />
  }
  return <Circle className="size-6 text-indigo-400 shrink-0" />
}

export default function LearnPage() {
  return (
    <div className="p-6 md:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">학습</h1>
        <p className="mt-1 text-sm text-slate-400">
          5단계 커리큘럼으로 프롬프트 엔지니어링을 마스터하세요.
        </p>
      </div>

      {/* Overall progress */}
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-300">전체 진행률</span>
          <span className="text-sm font-semibold text-indigo-400">0%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-700">
          <div
            className="h-2 rounded-full bg-indigo-600 transition-all"
            style={{ width: '0%' }}
            role="progressbar"
            aria-valuenow={0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="학습 진행률"
          />
        </div>
        <p className="text-xs text-slate-500">0 / 5 레벨 완료</p>
      </div>

      {/* Levels */}
      <div className="space-y-4">
        {levels.map(({ level, title, description, status, lessons }) => (
          <div
            key={level}
            className={
              status === 'locked'
                ? 'rounded-xl border border-slate-800 bg-slate-900/40 p-5 opacity-60'
                : 'rounded-xl border border-slate-700/50 bg-slate-800/60 p-5 hover:border-indigo-600/40 transition-colors cursor-pointer'
            }
          >
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center size-10 rounded-full border border-slate-700 bg-slate-800 shrink-0 text-sm font-bold text-slate-400">
                {level}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
                  <LevelIcon status={status} />
                </div>
                <p className="mt-1 text-xs text-slate-400">{description}</p>
                <p className="mt-2 text-xs text-slate-500">{lessons}개 레슨</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

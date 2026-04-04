import { FileText, Star, Layers, FlaskConical, PenSquare } from 'lucide-react'

const statCards = [
  {
    label: '총 프롬프트',
    value: '0',
    icon: FileText,
    description: '작성한 프롬프트 수',
  },
  {
    label: '평균 점수',
    value: '-',
    icon: Star,
    description: '평가된 프롬프트 평균',
  },
  {
    label: '사용 기법',
    value: '0',
    icon: Layers,
    description: '적용한 프롬프팅 기법',
  },
  {
    label: '평가 횟수',
    value: '0',
    icon: FlaskConical,
    description: '완료된 평가 수',
  },
]

export default function DashboardPage() {
  return (
    <div className="p-6 md:p-8 space-y-8">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">대시보드</h1>
        <p className="mt-1 text-sm text-slate-400">
          프롬프트 작성 현황과 학습 진행도를 확인하세요.
        </p>
      </div>

      {/* Stat cards */}
      <section aria-label="통계">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, description }) => (
            <div
              key={label}
              className="rounded-xl bg-slate-800/60 border border-slate-700/50 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{label}</span>
                <div className="flex items-center justify-center size-8 rounded-lg bg-indigo-600/10">
                  <Icon className="size-4 text-indigo-400" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-100">{value}</p>
              <p className="text-xs text-slate-500">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent prompts */}
      <section aria-label="최근 프롬프트">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-100">최근 프롬프트</h2>
        </div>
        <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-10 flex flex-col items-center justify-center text-center space-y-4">
          <div className="flex items-center justify-center size-12 rounded-full bg-slate-700/60">
            <FileText className="size-5 text-slate-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-300">아직 프롬프트가 없습니다</p>
            <p className="mt-1 text-xs text-slate-500">
              에디터에서 첫 번째 프롬프트를 작성해 보세요.
            </p>
          </div>
          <a
            href="/editor"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
          >
            <PenSquare className="size-4" />
            에디터 열기
          </a>
        </div>
      </section>

      {/* AI Recommendations */}
      <section aria-label="AI 추천">
        <h2 className="text-base font-semibold text-slate-100 mb-4">AI 추천</h2>
        <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-10 rounded-lg bg-slate-700/40 animate-pulse"
              aria-hidden="true"
            />
          ))}
          <p className="text-xs text-slate-500 text-center pt-1">
            프롬프트를 작성하면 맞춤 추천이 표시됩니다.
          </p>
        </div>
      </section>
    </div>
  )
}

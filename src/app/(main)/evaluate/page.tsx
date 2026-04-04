import { FlaskConical, Plus } from 'lucide-react'

export default function EvaluatePage() {
  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">평가</h1>
          <p className="mt-1 text-sm text-slate-400">
            프롬프트를 다양한 기준으로 평가하고 점수를 확인하세요.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors shrink-0"
          type="button"
        >
          <Plus className="size-4" />
          새 평가
        </button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {['총 평가', '평균 점수', '이번 주'].map((label) => (
          <div
            key={label}
            className="rounded-xl border border-slate-700/50 bg-slate-800/60 p-5 space-y-2"
          >
            <p className="text-xs text-slate-400">{label}</p>
            <p className="text-3xl font-bold text-slate-100">-</p>
          </div>
        ))}
      </div>

      {/* Empty state */}
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-12 flex flex-col items-center justify-center text-center space-y-4">
        <div className="flex items-center justify-center size-14 rounded-full bg-slate-700/60">
          <FlaskConical className="size-6 text-slate-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-300">평가 결과가 없습니다</p>
          <p className="mt-1 text-xs text-slate-500">
            프롬프트를 평가하면 여기에 결과가 표시됩니다.
          </p>
        </div>
      </div>
    </div>
  )
}

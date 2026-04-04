import { Library, Plus, Search } from 'lucide-react'

export default function LibraryPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">라이브러리</h1>
          <p className="mt-1 text-sm text-slate-400">
            저장된 프롬프트 템플릿을 관리하고 재사용하세요.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors shrink-0"
          type="button"
        >
          <Plus className="size-4" />
          저장하기
        </button>
      </div>

      {/* Search bar placeholder */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
        <input
          type="search"
          placeholder="프롬프트 검색..."
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-600 transition-colors"
          readOnly
        />
      </div>

      {/* Empty state */}
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-12 flex flex-col items-center justify-center text-center space-y-4">
        <div className="flex items-center justify-center size-14 rounded-full bg-slate-700/60">
          <Library className="size-6 text-slate-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-300">저장된 프롬프트가 없습니다</p>
          <p className="mt-1 text-xs text-slate-500">
            에디터에서 프롬프트를 저장하면 여기에 표시됩니다.
          </p>
        </div>
        <a
          href="/editor"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-slate-100 transition-colors"
        >
          에디터로 이동
        </a>
      </div>
    </div>
  )
}

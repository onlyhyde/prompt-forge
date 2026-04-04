export default function EditorPage() {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-800">
        <h1 className="text-2xl font-semibold text-slate-100">프롬프트 에디터</h1>
        <p className="mt-1 text-sm text-slate-400">
          프롬프트를 작성하고 기법을 적용해 보세요.
        </p>
      </div>

      {/* 3-panel layout placeholder */}
      <div className="flex flex-1 overflow-hidden divide-x divide-slate-800 min-h-0">
        {/* Panel 1: Technique selector */}
        <div className="hidden lg:flex flex-col w-64 shrink-0 bg-slate-900/50 p-4 gap-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">기법 선택</p>
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-9 rounded-lg bg-slate-800/60 animate-pulse"
              aria-hidden="true"
            />
          ))}
        </div>

        {/* Panel 2: Editor */}
        <div className="flex-1 flex flex-col p-4 gap-3 min-w-0">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            에디터
          </p>
          <div className="flex-1 rounded-xl border border-slate-700/50 bg-slate-800/40 flex items-center justify-center">
            <p className="text-sm text-slate-500">에디터 영역 (Wave 2에서 구현)</p>
          </div>
        </div>

        {/* Panel 3: Preview */}
        <div className="hidden md:flex flex-col w-80 shrink-0 p-4 gap-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">미리보기</p>
          <div className="flex-1 rounded-xl border border-slate-700/50 bg-slate-800/40 flex items-center justify-center">
            <p className="text-sm text-slate-500">미리보기 영역</p>
          </div>
        </div>
      </div>
    </div>
  )
}

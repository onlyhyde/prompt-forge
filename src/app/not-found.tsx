import Link from 'next/link'
import { FileQuestion, LayoutDashboard } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4">
      <div className="flex flex-col items-center text-center space-y-6 max-w-md">
        <div className="flex items-center justify-center size-16 rounded-full bg-slate-800 border border-slate-700">
          <FileQuestion className="size-8 text-slate-400" />
        </div>

        <div className="space-y-2">
          <p className="text-6xl font-bold text-slate-700 tabular-nums">404</p>
          <h1 className="text-xl font-semibold text-slate-100">페이지를 찾을 수 없습니다</h1>
          <p className="text-sm text-slate-400">
            요청하신 페이지가 존재하지 않거나 이동되었습니다.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
        >
          <LayoutDashboard className="size-4" />
          대시보드로 돌아가기
        </Link>
      </div>
    </div>
  )
}

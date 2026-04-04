'use client'

import { useEffect } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Log error to monitoring service in production
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4">
      <div className="flex flex-col items-center text-center space-y-6 max-w-md">
        <div className="flex items-center justify-center size-16 rounded-full bg-red-500/10 border border-red-500/20">
          <AlertTriangle className="size-8 text-red-400" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-slate-100">문제가 발생했습니다</h1>
          <p className="text-sm text-slate-400">
            예기치 않은 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.
          </p>
          {error.digest && (
            <p className="text-xs text-slate-600 font-mono">오류 코드: {error.digest}</p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
            type="button"
          >
            <RotateCcw className="size-4" />
            다시 시도
          </button>
          <a
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-slate-100 transition-colors"
          >
            대시보드로 이동
          </a>
        </div>
      </div>
    </div>
  )
}

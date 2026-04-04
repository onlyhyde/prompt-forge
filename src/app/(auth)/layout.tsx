import { Zap } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center px-4 py-12">
      {/* Logo mark */}
      <div className="flex items-center gap-2.5 mb-8">
        <div className="flex items-center justify-center size-9 rounded-xl bg-indigo-600">
          <Zap className="size-5 text-white" />
        </div>
        <span className="text-slate-100 font-semibold text-xl tracking-tight">PromptForge</span>
      </div>

      {/* Card */}
      <div className="w-full max-w-md rounded-2xl border border-slate-700/50 bg-slate-800/60 p-8 shadow-2xl">
        {children}
      </div>

      <p className="mt-6 text-xs text-slate-600">
        &copy; {new Date().getFullYear()} PromptForge. All rights reserved.
      </p>
    </div>
  )
}

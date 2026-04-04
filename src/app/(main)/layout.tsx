import { Sidebar } from '@/components/layouts/sidebar'

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-[#0F172A] overflow-hidden">
      {/* Fixed sidebar */}
      <Sidebar />

      {/* Main scrollable content area */}
      <main className="flex-1 overflow-y-auto min-w-0">
        {/* Extra bottom padding on mobile to clear the tab bar */}
        <div className="min-h-full pb-20 md:pb-0">{children}</div>
      </main>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  PenSquare,
  BookOpen,
  FlaskConical,
  Library,
  Settings,
  Zap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const navItems = [
  {
    href: '/dashboard',
    label: '대시보드',
    icon: LayoutDashboard,
  },
  {
    href: '/editor',
    label: '에디터',
    icon: PenSquare,
  },
  {
    href: '/learn',
    label: '학습',
    icon: BookOpen,
  },
  {
    href: '/evaluate',
    label: '평가',
    icon: FlaskConical,
  },
  {
    href: '/library',
    label: '라이브러리',
    icon: Library,
  },
] as const

const bottomNavItems = [
  ...navItems.slice(0, 5),
] as const

type Plan = 'free' | 'pro' | 'team'

interface SidebarProps {
  userEmail?: string
  userInitials?: string
  plan?: Plan
}

const planLabel: Record<Plan, string> = {
  free: 'Free',
  pro: 'Pro',
  team: 'Team',
}

const planColor: Record<Plan, string> = {
  free: 'bg-slate-700 text-slate-300',
  pro: 'bg-indigo-600 text-white',
  team: 'bg-violet-600 text-white',
}

export function Sidebar({
  userEmail = 'user@example.com',
  userInitials = 'U',
  plan = 'free',
}: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col h-full bg-[#0F172A] border-r border-slate-800 transition-all duration-300 ease-in-out shrink-0',
          collapsed ? 'w-[64px]' : 'w-[240px]'
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            'flex items-center gap-2.5 px-4 py-5 border-b border-slate-800',
            collapsed && 'justify-center px-2'
          )}
        >
          <div className="flex items-center justify-center size-8 rounded-lg bg-indigo-600 shrink-0">
            <Zap className="size-4 text-white" />
          </div>
          {!collapsed && (
            <span className="text-slate-100 font-semibold text-base tracking-tight">
              PromptForge
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 flex-1 px-2 py-4 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive(href)
                  ? 'bg-indigo-600/20 text-indigo-400'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100',
                collapsed && 'justify-center px-2'
              )}
              title={collapsed ? label : undefined}
            >
              <Icon
                className={cn(
                  'size-5 shrink-0',
                  isActive(href) ? 'text-indigo-400' : 'text-slate-400'
                )}
              />
              {!collapsed && <span>{label}</span>}
            </Link>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-slate-800 px-2 py-3 space-y-1">
          <Link
            href="/settings"
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              isActive('/settings')
                ? 'bg-indigo-600/20 text-indigo-400'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100',
              collapsed && 'justify-center px-2'
            )}
            title={collapsed ? '설정' : undefined}
          >
            <Settings className="size-5 shrink-0" />
            {!collapsed && <span>설정</span>}
          </Link>

          {/* User info */}
          {!collapsed && (
            <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 mt-1">
              <div className="flex items-center justify-center size-8 rounded-full bg-slate-700 text-slate-100 text-xs font-semibold shrink-0">
                {userInitials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-400 truncate">{userEmail}</p>
                <span
                  className={cn(
                    'inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold mt-0.5',
                    planColor[plan]
                  )}
                >
                  {planLabel[plan]}
                </span>
              </div>
            </div>
          )}

          {collapsed && (
            <div className="flex justify-center py-1">
              <div className="flex items-center justify-center size-8 rounded-full bg-slate-700 text-slate-100 text-xs font-semibold">
                {userInitials}
              </div>
            </div>
          )}

          {/* Collapse toggle */}
          <button
            onClick={() => setCollapsed((v) => !v)}
            className={cn(
              'flex items-center gap-2 w-full rounded-lg px-3 py-2 text-xs text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors',
              collapsed && 'justify-center px-2'
            )}
            aria-label={collapsed ? '사이드바 펼치기' : '사이드바 접기'}
          >
            {collapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <>
                <ChevronLeft className="size-4" />
                <span>접기</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around bg-[#0F172A] border-t border-slate-800 px-2 pb-safe">
        {bottomNavItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-col items-center gap-0.5 py-2.5 px-3 text-[10px] font-medium transition-colors min-w-0',
              isActive(href) ? 'text-indigo-400' : 'text-slate-500'
            )}
          >
            <Icon
              className={cn(
                'size-5 shrink-0',
                isActive(href) ? 'text-indigo-400' : 'text-slate-500'
              )}
            />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}

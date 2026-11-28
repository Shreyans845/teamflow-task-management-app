'use client'

import { FolderKanban, Kanban, LayoutDashboard, ListChecks, RotateCcw, Users, Waves, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type View = 'dashboard' | 'projects' | 'tasks' | 'board' | 'team'

export const NAV_ITEMS: { view: View; label: string; icon: typeof LayoutDashboard }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'projects', label: 'Projects', icon: FolderKanban },
  { view: 'tasks', label: 'Tasks', icon: ListChecks },
  { view: 'board', label: 'Kanban Board', icon: Kanban },
  { view: 'team', label: 'Team', icon: Users },
]

interface SidebarProps {
  view: View
  open: boolean
  onNavigate: (view: View) => void
  onClose: () => void
  onReset: () => void
  counts: Partial<Record<View, number>>
}

export function Sidebar({ view, open, onNavigate, onClose, onReset, counts }: SidebarProps) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-slate-300 transition-transform duration-200 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
              <Waves className="size-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-white">TeamFlow</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Workspace</p>
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ view: itemView, label, icon: Icon }) => {
              const active = itemView === view
              return (
                <li key={itemView}>
                  <button
                    type="button"
                    onClick={() => onNavigate(itemView)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      active ? 'bg-primary/15 text-teal-300' : 'hover:bg-white/5 hover:text-white',
                    )}
                  >
                    <Icon className={cn('size-4', active ? 'text-teal-300' : 'text-slate-400')} aria-hidden="true" />
                    <span className="flex-1 text-left">{label}</span>
                    {counts[itemView] !== undefined && (
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[11px]',
                          active ? 'bg-primary text-white' : 'bg-white/10 text-slate-300',
                        )}
                      >
                        {counts[itemView]}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onReset}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset sample data
          </button>
        </div>
      </aside>
    </>
  )
}

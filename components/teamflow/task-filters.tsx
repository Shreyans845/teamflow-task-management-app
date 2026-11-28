'use client'

import { Search, X } from 'lucide-react'
import { EMPTY_FILTERS, PRIORITIES, STATUSES, type TaskFilters } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import { Button, fieldClass } from './ui-bits'

interface TaskFiltersBarProps {
  filters: TaskFilters
  onChange: (filters: TaskFilters) => void
  showStatus?: boolean
  resultCount: number
}

export function TaskFiltersBar({ filters, onChange, showStatus = true, resultCount }: TaskFiltersBarProps) {
  const { projects, members } = useTeamFlow()
  const set = (key: keyof TaskFilters, value: string) => onChange({ ...filters, [key]: value })
  const active =
    filters.search !== '' ||
    filters.projectId !== 'all' ||
    filters.assigneeId !== 'all' ||
    filters.priority !== 'all' ||
    (showStatus && filters.status !== 'all')

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <input
            id="task-search"
            type="search"
            value={filters.search}
            onChange={(e) => set('search', e.target.value)}
            placeholder="Search tasks..."
            className={`${fieldClass} pl-9`}
          />
        </div>
        <div className={`grid grid-cols-2 gap-3 ${showStatus ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} lg:flex`}>
          <select
            aria-label="Filter by project"
            value={filters.projectId}
            onChange={(e) => set('projectId', e.target.value)}
            className={`${fieldClass} lg:w-44`}
          >
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by assignee"
            value={filters.assigneeId}
            onChange={(e) => set('assigneeId', e.target.value)}
            className={`${fieldClass} lg:w-40`}
          >
            <option value="all">All members</option>
            <option value="unassigned">Unassigned</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => set('priority', e.target.value)}
            className={`${fieldClass} lg:w-36`}
          >
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          {showStatus && (
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) => set('status', e.target.value)}
              className={`${fieldClass} lg:w-36`}
            >
              <option value="all">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span aria-live="polite">
          {resultCount} {resultCount === 1 ? 'task' : 'tasks'} found
        </span>
        {active && (
          <Button variant="ghost" size="sm" onClick={() => onChange(EMPTY_FILTERS)}>
            <X className="size-3.5" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  )
}

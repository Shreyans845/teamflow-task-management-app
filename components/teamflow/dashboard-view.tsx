'use client'

import { CircleCheck, Clock, FolderKanban, ListChecks } from 'lucide-react'
import { STATUSES, formatDate, isOverdue } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Task } from '@/lib/teamflow/types'
import { cn } from '@/lib/utils'
import { ActivityFeed } from './activity-feed'
import { Avatar, Button, Card, EmptyState, PriorityBadge } from './ui-bits'
import type { View } from './sidebar'

interface DashboardViewProps {
  onEditTask: (task: Task) => void
  onNavigate: (view: View) => void
}

export function DashboardView({ onEditTask, onNavigate }: DashboardViewProps) {
  const { projects, tasks, members } = useTeamFlow()
  const completed = tasks.filter((t) => t.status === 'completed').length
  const pending = tasks.length - completed
  const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  const stats = [
    { label: 'Total Projects', value: projects.length, icon: FolderKanban, tone: 'bg-teal-50 text-teal-700' },
    { label: 'Total Tasks', value: tasks.length, icon: ListChecks, tone: 'bg-sky-50 text-sky-700' },
    { label: 'Completed Tasks', value: completed, icon: CircleCheck, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Pending Tasks', value: pending, icon: Clock, tone: 'bg-amber-50 text-amber-700' },
  ]

  const upcoming = tasks
    .filter((t) => t.status !== 'completed')
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
            <span className={cn('flex size-11 items-center justify-center rounded-xl', tone)}>
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xl font-semibold text-foreground">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          </Card>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-foreground">Project progress</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('projects')}>
              View all
            </Button>
          </div>
          {projects.length === 0 ? (
            <EmptyState
              icon={<FolderKanban className="size-5" />}
              title="No projects yet"
              description="Create your first project to start tracking progress."
              action={<Button onClick={() => onNavigate('projects')}>Go to projects</Button>}
            />
          ) : (
            <ul className="flex flex-col">
              {projects.map((project) => {
                const projectTasks = tasks.filter((t) => t.projectId === project.id)
                const done = projectTasks.filter((t) => t.status === 'completed').length
                const pct = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0
                return (
                  <li key={project.id} className="border-b border-border px-5 py-4 last:border-b-0">
                    <div className="mb-2 flex items-center justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
                        <span className="truncate text-sm font-medium text-foreground">{project.name}</span>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {done}/{projectTasks.length} tasks · {pct}%
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${project.name} progress`}
                    >
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-foreground">Recent activity</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('team')}>
              View all
            </Button>
          </div>
          <ActivityFeed limit={6} />
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-foreground">Upcoming deadlines</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('tasks')}>
              All tasks
            </Button>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState
              icon={<CircleCheck className="size-5" />}
              title="All caught up"
              description="There are no pending tasks right now."
            />
          ) : (
            <ul className="flex flex-col">
              {upcoming.map((task) => {
                const assignee = members.find((m) => m.id === task.assigneeId)
                const overdue = isOverdue(task)
                return (
                  <li key={task.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-muted/60"
                    >
                      <Avatar member={assignee} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">{task.title}</span>
                        <span className={cn('text-xs', overdue ? 'font-medium text-rose-600' : 'text-muted-foreground')}>
                          {overdue ? 'Overdue · ' : 'Due '}
                          {formatDate(task.dueDate)}
                        </span>
                      </span>
                      <PriorityBadge priority={task.priority} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-foreground">Tasks by status</h2>
          <p className="mb-4 text-sm text-muted-foreground">{completionRate}% of all tasks completed</p>
          <ul className="flex flex-col gap-4">
            {STATUSES.map((status) => {
              const count = tasks.filter((t) => t.status === status.value).length
              const pct = tasks.length ? (count / tasks.length) * 100 : 0
              return (
                <li key={status.value}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-foreground">
                      <span className={cn('size-2 rounded-full', status.dot)} aria-hidden="true" />
                      {status.label}
                    </span>
                    <span className="font-medium text-foreground">{count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className={cn('h-full rounded-full', status.dot)} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>
    </div>
  )
}

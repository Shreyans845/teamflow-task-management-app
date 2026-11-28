'use client'

import { useState } from 'react'
import { ListChecks, Pencil, Plus, Trash2 } from 'lucide-react'
import { STATUSES, filterTasks, formatDate, isOverdue, type TaskFilters } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Status, Task, TaskInput } from '@/lib/teamflow/types'
import { cn } from '@/lib/utils'
import { ConfirmDialog } from './modal'
import { TaskFiltersBar } from './task-filters'
import { Avatar, Button, Card, EmptyState, PriorityBadge } from './ui-bits'

interface TasksViewProps {
  filters: TaskFilters
  onFiltersChange: (filters: TaskFilters) => void
  onEditTask: (task: Task) => void
  onNewTask: (defaults?: Partial<TaskInput>) => void
}

const statusSelectClass =
  'rounded-full border-0 py-1 pl-2.5 pr-7 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30'

export function TasksView({ filters, onFiltersChange, onEditTask, onNewTask }: TasksViewProps) {
  const { tasks, projects, members, moveTask, deleteTask } = useTeamFlow()
  const [toDelete, setToDelete] = useState<Task | null>(null)
  const visible = filterTasks(tasks, filters).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const projectOf = (id: string) => projects.find((p) => p.id === id)
  const memberOf = (id: string | null) => members.find((m) => m.id === id)

  const renderStatusSelect = (task: Task) => {
    const s = STATUSES.find((x) => x.value === task.status)!
    return (
      <select
        aria-label={`Status of ${task.title}`}
        value={task.status}
        onChange={(e) => moveTask(task.id, e.target.value as Status)}
        className={cn(statusSelectClass, s.badge)}
      >
        {STATUSES.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    )
  }

  const renderActions = (task: Task) => (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="icon" onClick={() => onEditTask(task)} aria-label={`Edit ${task.title}`}>
        <Pencil className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setToDelete(task)}
        className="hover:bg-rose-50 hover:text-rose-600"
        aria-label={`Delete ${task.title}`}
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Search, filter and update every task across projects.</p>
      </div>

      <TaskFiltersBar filters={filters} onChange={onFiltersChange} resultCount={visible.length} />

      <Card className="overflow-hidden">
        {visible.length === 0 ? (
          <EmptyState
            icon={<ListChecks className="size-5" />}
            title={tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
            description={
              tasks.length === 0 ? 'Create a task to get your team moving.' : 'Try changing your search or filters.'
            }
            action={
              tasks.length === 0 ? (
                <Button onClick={() => onNewTask()}>
                  <Plus className="size-4" />
                  Create task
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Task
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Assignee
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Priority
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Due
                  </th>
                  <th scope="col" className="px-5 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((task) => {
                  const project = projectOf(task.projectId)
                  const assignee = memberOf(task.assigneeId)
                  const overdue = isOverdue(task)
                  return (
                    <tr key={task.id} className="border-b border-border last:border-b-0 hover:bg-muted/40">
                      <td className="max-w-xs px-5 py-3">
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          className={cn(
                            'block max-w-full truncate text-left font-medium text-foreground hover:text-primary',
                            task.status === 'completed' && 'text-muted-foreground line-through',
                          )}
                        >
                          {task.title}
                        </button>
                        {project && (
                          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="size-2 rounded-full" style={{ backgroundColor: project.color }} />
                            {project.name}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar member={assignee} size="sm" />
                          <span className="truncate text-foreground">{assignee?.name ?? 'Unassigned'}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="px-3 py-3">
                        {renderStatusSelect(task)}
                      </td>
                      <td className={cn('whitespace-nowrap px-3 py-3', overdue ? 'font-medium text-rose-600' : 'text-muted-foreground')}>
                        {formatDate(task.dueDate)}
                      </td>
                      <td className="px-5 py-3">
                        {renderActions(task)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <ul className="flex flex-col md:hidden">
              {visible.map((task) => {
                const project = projectOf(task.projectId)
                const assignee = memberOf(task.assigneeId)
                return (
                  <li key={task.id} className="flex flex-col gap-3 border-b border-border p-4 last:border-b-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          className={cn(
                            'text-left font-medium text-foreground',
                            task.status === 'completed' && 'text-muted-foreground line-through',
                          )}
                        >
                          {task.title}
                        </button>
                        {project && <p className="text-xs text-muted-foreground">{project.name}</p>}
                      </div>
                      {renderActions(task)}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {renderStatusSelect(task)}
                      <PriorityBadge priority={task.priority} />
                      <span className={cn('text-xs', isOverdue(task) ? 'font-medium text-rose-600' : 'text-muted-foreground')}>
                        {formatDate(task.dueDate)}
                      </span>
                      <span className="ml-auto">
                        <Avatar member={assignee} size="sm" />
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete task?"
        message={`"${toDelete?.title}" will be permanently deleted.`}
        confirmLabel="Delete task"
        onConfirm={() => toDelete && deleteTask(toDelete.id)}
        onClose={() => setToDelete(null)}
      />
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Calendar, GripVertical, Plus } from 'lucide-react'
import { STATUSES, filterTasks, formatDate, isOverdue, type TaskFilters } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Status, Task, TaskInput } from '@/lib/teamflow/types'
import { cn } from '@/lib/utils'
import { TaskFiltersBar } from './task-filters'
import { Avatar, Button, PriorityBadge } from './ui-bits'

interface BoardViewProps {
  filters: TaskFilters
  onFiltersChange: (filters: TaskFilters) => void
  onEditTask: (task: Task) => void
  onNewTask: (defaults?: Partial<TaskInput>) => void
}

export function BoardView({ filters, onFiltersChange, onEditTask, onNewTask }: BoardViewProps) {
  const { tasks, projects, members, moveTask } = useTeamFlow()
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overColumn, setOverColumn] = useState<Status | null>(null)
  const visible = filterTasks(tasks, filters, { ignoreStatus: true })

  const handleDrop = (event: React.DragEvent, status: Status) => {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain') || draggingId
    if (id) moveTask(id, status)
    setDraggingId(null)
    setOverColumn(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Drag cards between columns to update their status.</p>
      </div>

      <TaskFiltersBar filters={filters} onChange={onFiltersChange} showStatus={false} resultCount={visible.length} />

      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="grid min-w-[1040px] grid-cols-4 gap-4">
          {STATUSES.map((status) => {
            const columnTasks = visible.filter((t) => t.status === status.value)
            const isOver = overColumn === status.value
            return (
              <section
                key={status.value}
                aria-label={`${status.label} column`}
                onDragOver={(e) => {
                  e.preventDefault()
                  e.dataTransfer.dropEffect = 'move'
                  if (overColumn !== status.value) setOverColumn(status.value)
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverColumn(null)
                }}
                onDrop={(e) => handleDrop(e, status.value)}
                className={cn(
                  'flex min-h-[28rem] flex-col rounded-xl border-2 bg-slate-200/50 p-3 transition-colors',
                  isOver ? 'border-dashed border-primary bg-teal-50/70' : 'border-transparent',
                )}
              >
                <header className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={cn('size-2.5 rounded-full', status.dot)} aria-hidden="true" />
                    <h2 className="text-sm font-semibold text-foreground">{status.label}</h2>
                    <span className="rounded-full bg-card px-2 py-0.5 text-xs font-medium text-muted-foreground">
                      {columnTasks.length}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onNewTask({ status: status.value })}
                    aria-label={`Add task to ${status.label}`}
                  >
                    <Plus className="size-4" />
                  </Button>
                </header>

                <ul className="flex flex-1 flex-col gap-3">
                  {columnTasks.map((task) => {
                    const project = projects.find((p) => p.id === task.projectId)
                    const assignee = members.find((m) => m.id === task.assigneeId)
                    const overdue = isOverdue(task)
                    return (
                      <li
                        key={task.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', task.id)
                          e.dataTransfer.effectAllowed = 'move'
                          setDraggingId(task.id)
                        }}
                        onDragEnd={() => {
                          setDraggingId(null)
                          setOverColumn(null)
                        }}
                        className={cn(
                          'group cursor-grab rounded-xl border border-border bg-card p-3.5 shadow-sm transition hover:border-primary/40 hover:shadow-md active:cursor-grabbing',
                          draggingId === task.id && 'opacity-40',
                        )}
                      >
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            className="flex-1 text-left text-sm font-medium leading-snug text-foreground hover:text-primary"
                          >
                            {task.title}
                          </button>
                          <GripVertical
                            className="mt-0.5 size-4 shrink-0 text-slate-300 group-hover:text-slate-400"
                            aria-hidden="true"
                          />
                        </div>
                        {project && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="size-2 rounded-full" style={{ backgroundColor: project.color }} />
                            <span className="truncate">{project.name}</span>
                          </p>
                        )}
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <PriorityBadge priority={task.priority} />
                            {task.dueDate && (
                              <span
                                className={cn(
                                  'flex items-center gap-1 text-xs',
                                  overdue ? 'font-medium text-rose-600' : 'text-muted-foreground',
                                )}
                              >
                                <Calendar className="size-3" aria-hidden="true" />
                                {formatDate(task.dueDate).replace(/, \d{4}$/, '')}
                              </span>
                            )}
                          </div>
                          <Avatar member={assignee} size="sm" />
                        </div>
                      </li>
                    )
                  })}
                  {columnTasks.length === 0 && (
                    <li className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-muted-foreground">
                      Drop tasks here
                    </li>
                  )}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

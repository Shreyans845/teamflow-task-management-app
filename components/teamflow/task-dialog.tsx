'use client'

import { useState } from 'react'
import { PRIORITIES, STATUSES } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Priority, Status, Task, TaskInput } from '@/lib/teamflow/types'
import { Modal } from './modal'
import { Button, Field, fieldClass } from './ui-bits'

interface TaskDialogProps {
  open: boolean
  task: Task | null
  defaults?: Partial<TaskInput>
  onClose: () => void
}

export function TaskDialog({ open, task, defaults, onClose }: TaskDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? 'Edit task' : 'New task'}
      description={task ? 'Update details, assignee or status.' : 'Add a task and assign it to a teammate.'}
    >
      <TaskForm task={task} defaults={defaults} onClose={onClose} />
    </Modal>
  )
}

function TaskForm({ task, defaults, onClose }: Omit<TaskDialogProps, 'open'>) {
  const { projects, members, addTask, updateTask, deleteTask } = useTeamFlow()
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [form, setForm] = useState<TaskInput>(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    projectId: task?.projectId ?? defaults?.projectId ?? projects[0]?.id ?? '',
    assigneeId: task?.assigneeId ?? defaults?.assigneeId ?? null,
    priority: task?.priority ?? defaults?.priority ?? 'medium',
    status: task?.status ?? defaults?.status ?? 'todo',
    dueDate: task?.dueDate ?? defaults?.dueDate ?? '',
  }))

  const set = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  if (projects.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">Create a project first, then you can add tasks to it.</p>
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    )
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const input = { ...form, title: form.title.trim(), description: form.description.trim() }
    if (!input.title || !input.projectId) return
    if (task) updateTask(task.id, input)
    else addTask(input)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Title" htmlFor="task-title">
        <input
          id="task-title"
          required
          maxLength={120}
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Design login screen"
          className={fieldClass}
        />
      </Field>
      <Field label="Description" htmlFor="task-description">
        <textarea
          id="task-description"
          rows={3}
          maxLength={500}
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Add more detail (optional)"
          className={`${fieldClass} resize-none`}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Project" htmlFor="task-project">
          <select
            id="task-project"
            required
            value={form.projectId}
            onChange={(e) => set('projectId', e.target.value)}
            className={fieldClass}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Assignee" htmlFor="task-assignee">
          <select
            id="task-assignee"
            value={form.assigneeId ?? ''}
            onChange={(e) => set('assigneeId', e.target.value || null)}
            className={fieldClass}
          >
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Priority" htmlFor="task-priority">
          <select
            id="task-priority"
            value={form.priority}
            onChange={(e) => set('priority', e.target.value as Priority)}
            className={fieldClass}
          >
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status" htmlFor="task-status">
          <select
            id="task-status"
            value={form.status}
            onChange={(e) => set('status', e.target.value as Status)}
            className={fieldClass}
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Due date" htmlFor="task-due">
          <input
            id="task-due"
            type="date"
            value={form.dueDate}
            onChange={(e) => set('dueDate', e.target.value)}
            className={fieldClass}
          />
        </Field>
      </div>

      <div className="mt-2 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {task &&
            (confirmingDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Delete this task?</span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    deleteTask(task.id)
                    onClose()
                  }}
                >
                  Yes, delete
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmingDelete(false)}>
                  No
                </Button>
              </div>
            ) : (
              <Button variant="ghost" className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => setConfirmingDelete(true)}>
                Delete task
              </Button>
            ))}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{task ? 'Save changes' : 'Create task'}</Button>
        </div>
      </div>
    </form>
  )
}

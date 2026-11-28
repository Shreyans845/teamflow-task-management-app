import type { Priority, Status, Task } from './types'

export const STATUSES: { value: Status; label: string; dot: string; badge: string }[] = [
  { value: 'todo', label: 'To Do', dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-700' },
  { value: 'in-progress', label: 'In Progress', dot: 'bg-sky-500', badge: 'bg-sky-50 text-sky-700' },
  { value: 'in-review', label: 'In Review', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700' },
  { value: 'completed', label: 'Completed', dot: 'bg-teal-500', badge: 'bg-teal-50 text-teal-700' },
]

export const PRIORITIES: { value: Priority; label: string; badge: string }[] = [
  { value: 'low', label: 'Low', badge: 'bg-slate-100 text-slate-600' },
  { value: 'medium', label: 'Medium', badge: 'bg-amber-50 text-amber-700' },
  { value: 'high', label: 'High', badge: 'bg-rose-50 text-rose-700' },
]

export const PROJECT_COLORS = ['#0d9488', '#2563eb', '#7c3aed', '#db2777', '#ea580c', '#0891b2']
export const MEMBER_COLORS = ['#0d9488', '#2563eb', '#7c3aed', '#db2777', '#ea580c', '#475569']

export const statusLabel = (status: Status) => STATUSES.find((s) => s.value === status)?.label ?? status
export const priorityLabel = (priority: Priority) =>
  PRIORITIES.find((p) => p.value === priority)?.label ?? priority

export interface TaskFilters {
  search: string
  projectId: string
  assigneeId: string
  priority: string
  status: string
}

export const EMPTY_FILTERS: TaskFilters = {
  search: '',
  projectId: 'all',
  assigneeId: 'all',
  priority: 'all',
  status: 'all',
}

export function filterTasks(tasks: Task[], filters: TaskFilters, options: { ignoreStatus?: boolean } = {}) {
  const query = filters.search.trim().toLowerCase()
  return tasks.filter((task) => {
    if (query && !`${task.title} ${task.description}`.toLowerCase().includes(query)) return false
    if (filters.projectId !== 'all' && task.projectId !== filters.projectId) return false
    if (filters.assigneeId === 'unassigned' && task.assigneeId) return false
    if (filters.assigneeId !== 'all' && filters.assigneeId !== 'unassigned' && task.assigneeId !== filters.assigneeId)
      return false
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false
    if (!options.ignoreStatus && filters.status !== 'all' && task.status !== filters.status) return false
    return true
  })
}

export function formatDate(date: string) {
  if (!date) return 'No date'
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>) {
  if (!task.dueDate || task.status === 'completed') return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(`${task.dueDate}T00:00:00`) < today
}

export function timeAgo(iso: string) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

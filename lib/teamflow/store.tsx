'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { statusLabel } from './constants'
import { createSampleData } from './sample-data'
import type { ActivityType, AppData, MemberInput, ProjectInput, Status, TaskInput } from './types'

const STORAGE_KEY = 'teamflow-data-v1'
const MAX_ACTIVITIES = 50

interface TeamFlowContextValue extends AppData {
  hydrated: boolean
  addProject: (input: ProjectInput) => void
  updateProject: (id: string, input: ProjectInput) => void
  deleteProject: (id: string) => void
  addTask: (input: TaskInput) => void
  updateTask: (id: string, input: TaskInput) => void
  deleteTask: (id: string) => void
  moveTask: (id: string, status: Status) => void
  addMember: (input: MemberInput) => void
  updateMember: (id: string, input: MemberInput) => void
  deleteMember: (id: string) => void
  resetData: () => void
}

const TeamFlowContext = createContext<TeamFlowContextValue | null>(null)

const EMPTY: AppData = { members: [], projects: [], tasks: [], activities: [] }

const newId = () => crypto.randomUUID()

function log(data: AppData, message: string, type: ActivityType): AppData {
  const activity = { id: newId(), message, type, timestamp: new Date().toISOString() }
  return { ...data, activities: [activity, ...data.activities].slice(0, MAX_ACTIVITIES) }
}

export function TeamFlowProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      setData(raw ? (JSON.parse(raw) as AppData) : createSampleData())
    } catch {
      setData(createSampleData())
    }
  }, [])

  useEffect(() => {
    if (data) localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const update = useCallback((fn: (prev: AppData) => AppData) => {
    setData((prev) => (prev ? fn(prev) : prev))
  }, [])

  const memberName = (d: AppData, id: string | null) => d.members.find((m) => m.id === id)?.name

  const actions = useMemo(
    () => ({
      addProject: (input: ProjectInput) =>
        update((d) =>
          log(
            { ...d, projects: [...d.projects, { ...input, id: newId(), createdAt: new Date().toISOString() }] },
            `Project "${input.name}" was created`,
            'create',
          ),
        ),
      updateProject: (id: string, input: ProjectInput) =>
        update((d) =>
          log(
            { ...d, projects: d.projects.map((p) => (p.id === id ? { ...p, ...input } : p)) },
            `Project "${input.name}" was updated`,
            'update',
          ),
        ),
      deleteProject: (id: string) =>
        update((d) => {
          const project = d.projects.find((p) => p.id === id)
          if (!project) return d
          return log(
            {
              ...d,
              projects: d.projects.filter((p) => p.id !== id),
              tasks: d.tasks.filter((t) => t.projectId !== id),
            },
            `Project "${project.name}" and its tasks were deleted`,
            'delete',
          )
        }),
      addTask: (input: TaskInput) =>
        update((d) => {
          const assignee = memberName(d, input.assigneeId)
          return log(
            { ...d, tasks: [...d.tasks, { ...input, id: newId(), createdAt: new Date().toISOString() }] },
            assignee
              ? `Task "${input.title}" was created and assigned to ${assignee}`
              : `Task "${input.title}" was created`,
            'create',
          )
        }),
      updateTask: (id: string, input: TaskInput) =>
        update((d) => {
          const prev = d.tasks.find((t) => t.id === id)
          if (!prev) return d
          const next = { ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...input } : t)) }
          let message = `Task "${input.title}" was updated`
          let type: ActivityType = 'update'
          if (prev.status !== input.status) {
            message = `"${input.title}" moved to ${statusLabel(input.status)}`
            type = 'move'
          } else if (prev.assigneeId !== input.assigneeId) {
            const assignee = memberName(d, input.assigneeId)
            message = assignee ? `"${input.title}" assigned to ${assignee}` : `"${input.title}" was unassigned`
          }
          return log(next, message, type)
        }),
      deleteTask: (id: string) =>
        update((d) => {
          const task = d.tasks.find((t) => t.id === id)
          if (!task) return d
          return log({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }, `Task "${task.title}" was deleted`, 'delete')
        }),
      moveTask: (id: string, status: Status) =>
        update((d) => {
          const task = d.tasks.find((t) => t.id === id)
          if (!task || task.status === status) return d
          return log(
            { ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, status } : t)) },
            `"${task.title}" moved to ${statusLabel(status)}`,
            'move',
          )
        }),
      addMember: (input: MemberInput) =>
        update((d) =>
          log({ ...d, members: [...d.members, { ...input, id: newId() }] }, `${input.name} joined the team`, 'create'),
        ),
      updateMember: (id: string, input: MemberInput) =>
        update((d) =>
          log(
            { ...d, members: d.members.map((m) => (m.id === id ? { ...m, ...input } : m)) },
            `${input.name}'s profile was updated`,
            'update',
          ),
        ),
      deleteMember: (id: string) =>
        update((d) => {
          const member = d.members.find((m) => m.id === id)
          if (!member) return d
          return log(
            {
              ...d,
              members: d.members.filter((m) => m.id !== id),
              tasks: d.tasks.map((t) => (t.assigneeId === id ? { ...t, assigneeId: null } : t)),
            },
            `${member.name} was removed from the team`,
            'delete',
          )
        }),
      resetData: () => setData(createSampleData()),
    }),
    [update],
  )

  const value = useMemo<TeamFlowContextValue>(
    () => ({ ...(data ?? EMPTY), hydrated: data !== null, ...actions }),
    [data, actions],
  )

  return <TeamFlowContext.Provider value={value}>{children}</TeamFlowContext.Provider>
}

export function useTeamFlow() {
  const ctx = useContext(TeamFlowContext)
  if (!ctx) throw new Error('useTeamFlow must be used within TeamFlowProvider')
  return ctx
}

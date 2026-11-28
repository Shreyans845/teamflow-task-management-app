'use client'

import { useState } from 'react'
import { Calendar, FolderKanban, Kanban, Pencil, Plus, Trash2 } from 'lucide-react'
import { formatDate } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Project, TaskInput } from '@/lib/teamflow/types'
import { ConfirmDialog } from './modal'
import { ProjectDialog } from './project-dialog'
import { Avatar, Button, Card, EmptyState } from './ui-bits'

interface ProjectsViewProps {
  onNewTask: (defaults?: Partial<TaskInput>) => void
  onOpenBoard: (projectId: string) => void
}

export function ProjectsView({ onNewTask, onOpenBoard }: ProjectsViewProps) {
  const { projects, tasks, members, deleteProject } = useTeamFlow()
  const [dialog, setDialog] = useState<{ open: boolean; project: Project | null }>({ open: false, project: null })
  const [toDelete, setToDelete] = useState<Project | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {projects.length} {projects.length === 1 ? 'project' : 'projects'} in your workspace
        </p>
        <Button onClick={() => setDialog({ open: true, project: null })}>
          <Plus className="size-4" />
          New project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FolderKanban className="size-5" />}
            title="No projects yet"
            description="Projects help you organize tasks by goal or client."
            action={
              <Button onClick={() => setDialog({ open: true, project: null })}>
                <Plus className="size-4" />
                Create project
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {projects.map((project) => {
            const projectTasks = tasks.filter((t) => t.projectId === project.id)
            const done = projectTasks.filter((t) => t.status === 'completed').length
            const pct = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0
            const assigneeIds = [...new Set(projectTasks.map((t) => t.assigneeId).filter(Boolean))]
            const team = members.filter((m) => assigneeIds.includes(m.id))
            return (
              <Card key={project.id} className="flex flex-col overflow-hidden">
                <div className="h-1.5" style={{ backgroundColor: project.color }} aria-hidden="true" />
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-foreground">{project.name}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {project.description || 'No description'}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDialog({ open: true, project })}
                        aria-label={`Edit ${project.name}`}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setToDelete(project)}
                        className="hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${project.name}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                      <span>
                        {done} of {projectTasks.length} tasks completed
                      </span>
                      <span className="font-medium text-foreground">{pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {team.length === 0 ? (
                        <span className="text-xs text-muted-foreground">No assignees</span>
                      ) : (
                        team.slice(0, 4).map((m) => (
                          <span key={m.id} className="rounded-full ring-2 ring-card">
                            <Avatar member={m} size="sm" />
                          </span>
                        ))
                      )}
                    </div>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="size-3.5" aria-hidden="true" />
                      {formatDate(project.dueDate)}
                    </span>
                  </div>

                  <div className="mt-auto flex gap-2 border-t border-border pt-4">
                    <Button variant="outline" size="sm" className="flex-1 justify-center" onClick={() => onOpenBoard(project.id)}>
                      <Kanban className="size-3.5" />
                      Open board
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 justify-center"
                      onClick={() => onNewTask({ projectId: project.id })}
                    >
                      <Plus className="size-3.5" />
                      Add task
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <ProjectDialog
        open={dialog.open}
        project={dialog.project}
        onClose={() => setDialog({ open: false, project: null })}
      />
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete project?"
        message={`"${toDelete?.name}" and all of its tasks will be permanently deleted.`}
        confirmLabel="Delete project"
        onConfirm={() => toDelete && deleteProject(toDelete.id)}
        onClose={() => setToDelete(null)}
      />
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Menu, Plus } from 'lucide-react'
import { EMPTY_FILTERS, type TaskFilters } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Task, TaskInput } from '@/lib/teamflow/types'
import { BoardView } from './board-view'
import { DashboardView } from './dashboard-view'
import { ConfirmDialog } from './modal'
import { ProjectsView } from './projects-view'
import { NAV_ITEMS, Sidebar, type View } from './sidebar'
import { TaskDialog } from './task-dialog'
import { TasksView } from './tasks-view'
import { TeamView } from './team-view'
import { Button } from './ui-bits'

const SUBTITLES: Record<View, string> = {
  dashboard: 'An overview of your projects and team progress',
  projects: 'Create and manage your projects',
  tasks: 'All tasks across your workspace',
  board: 'Visualize work in progress',
  team: 'Your teammates and recent activity',
}

interface TaskDialogState {
  open: boolean
  task: Task | null
  defaults?: Partial<TaskInput>
}

export function AppShell() {
  const { hydrated, projects, tasks, members, resetData } = useTeamFlow()
  const [view, setView] = useState<View>('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [filters, setFilters] = useState<TaskFilters>(EMPTY_FILTERS)
  const [taskDialog, setTaskDialog] = useState<TaskDialogState>({ open: false, task: null })
  const [confirmReset, setConfirmReset] = useState(false)

  const navigate = (next: View) => {
    setView(next)
    setMenuOpen(false)
    window.scrollTo({ top: 0 })
  }
  const openNewTask = (defaults?: Partial<TaskInput>) => setTaskDialog({ open: true, task: null, defaults })
  const openEditTask = (task: Task) => setTaskDialog({ open: true, task })
  const closeTaskDialog = () => setTaskDialog({ open: false, task: null })

  const title = NAV_ITEMS.find((item) => item.view === view)?.label ?? 'Dashboard'

  return (
    <div className="min-h-dvh bg-background lg:flex">
      <Sidebar
        view={view}
        open={menuOpen}
        onNavigate={navigate}
        onClose={() => setMenuOpen(false)}
        onReset={() => setConfirmReset(true)}
        counts={{ projects: projects.length, tasks: tasks.length, team: members.length }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 text-foreground hover:bg-card lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-semibold tracking-tight text-foreground">{title}</h1>
              <p className="hidden truncate text-sm text-muted-foreground sm:block">{SUBTITLES[view]}</p>
            </div>
            <Button onClick={() => openNewTask()} disabled={!hydrated}>
              <Plus className="size-4" />
              <span className="hidden sm:inline">New task</span>
              <span className="sr-only sm:hidden">New task</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {!hydrated ? (
            <div className="flex h-64 items-center justify-center text-sm text-muted-foreground" role="status">
              Loading your workspace...
            </div>
          ) : (
            <>
              {view === 'dashboard' && <DashboardView onEditTask={openEditTask} onNavigate={navigate} />}
              {view === 'projects' && (
                <ProjectsView
                  onNewTask={openNewTask}
                  onOpenBoard={(projectId) => {
                    setFilters({ ...EMPTY_FILTERS, projectId })
                    navigate('board')
                  }}
                />
              )}
              {view === 'tasks' && (
                <TasksView
                  filters={filters}
                  onFiltersChange={setFilters}
                  onEditTask={openEditTask}
                  onNewTask={openNewTask}
                />
              )}
              {view === 'board' && (
                <BoardView
                  filters={filters}
                  onFiltersChange={setFilters}
                  onEditTask={openEditTask}
                  onNewTask={openNewTask}
                />
              )}
              {view === 'team' && (
                <TeamView
                  onViewMemberTasks={(assigneeId) => {
                    setFilters({ ...EMPTY_FILTERS, assigneeId })
                    navigate('tasks')
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      <TaskDialog
        open={taskDialog.open}
        task={taskDialog.task}
        defaults={taskDialog.defaults}
        onClose={closeTaskDialog}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset sample data?"
        message="All your projects, tasks, team members and activity will be replaced with the original sample data."
        confirmLabel="Reset data"
        onConfirm={() => {
          resetData()
          setFilters(EMPTY_FILTERS)
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  )
}

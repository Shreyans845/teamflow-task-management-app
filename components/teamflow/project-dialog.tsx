'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { PROJECT_COLORS } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Project, ProjectInput } from '@/lib/teamflow/types'
import { Modal } from './modal'
import { Button, Field, fieldClass } from './ui-bits'

interface ProjectDialogProps {
  open: boolean
  project: Project | null
  onClose: () => void
}

export function ProjectDialog({ open, project, onClose }: ProjectDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'New project'}
      description="Projects group related tasks together."
    >
      <ProjectForm project={project} onClose={onClose} />
    </Modal>
  )
}

function ProjectForm({ project, onClose }: Omit<ProjectDialogProps, 'open'>) {
  const { addProject, updateProject, projects } = useTeamFlow()
  const [form, setForm] = useState<ProjectInput>(() => ({
    name: project?.name ?? '',
    description: project?.description ?? '',
    color: project?.color ?? PROJECT_COLORS[projects.length % PROJECT_COLORS.length],
    dueDate: project?.dueDate ?? '',
  }))

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const input = { ...form, name: form.name.trim(), description: form.description.trim() }
    if (!input.name) return
    if (project) updateProject(project.id, input)
    else addProject(input)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Project name" htmlFor="project-name">
        <input
          id="project-name"
          required
          maxLength={80}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Website Redesign"
          className={fieldClass}
        />
      </Field>
      <Field label="Description" htmlFor="project-description">
        <textarea
          id="project-description"
          rows={3}
          maxLength={300}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="What is this project about?"
          className={`${fieldClass} resize-none`}
        />
      </Field>
      <Field label="Due date" htmlFor="project-due">
        <input
          id="project-due"
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          className={fieldClass}
        />
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-foreground">Color</legend>
        <div className="flex flex-wrap gap-2">
          {PROJECT_COLORS.map((color) => (
            <label key={color} className="cursor-pointer">
              <input
                type="radio"
                name="project-color"
                value={color}
                checked={form.color === color}
                onChange={() => setForm({ ...form, color })}
                className="peer sr-only"
              />
              <span className="sr-only">{color}</span>
              <span
                className="flex size-8 items-center justify-center rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-slate-400 peer-focus-visible:ring-2 peer-focus-visible:ring-primary"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              >
                {form.color === color && <Check className="size-4 text-white" />}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-2 flex justify-end gap-2 border-t border-border pt-4">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{project ? 'Save changes' : 'Create project'}</Button>
      </div>
    </form>
  )
}

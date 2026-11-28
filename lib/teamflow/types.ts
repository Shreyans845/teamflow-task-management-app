export type Priority = 'low' | 'medium' | 'high'
export type Status = 'todo' | 'in-progress' | 'in-review' | 'completed'

export interface Member {
  id: string
  name: string
  role: string
  email: string
  color: string
}

export interface Project {
  id: string
  name: string
  description: string
  color: string
  dueDate: string
  createdAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  projectId: string
  assigneeId: string | null
  priority: Priority
  status: Status
  dueDate: string
  createdAt: string
}

export type ActivityType = 'create' | 'update' | 'delete' | 'move'

export interface Activity {
  id: string
  message: string
  type: ActivityType
  timestamp: string
}

export interface AppData {
  members: Member[]
  projects: Project[]
  tasks: Task[]
  activities: Activity[]
}

export type TaskInput = Omit<Task, 'id' | 'createdAt'>
export type ProjectInput = Omit<Project, 'id' | 'createdAt'>
export type MemberInput = Omit<Member, 'id'>

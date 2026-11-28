import type { AppData, Priority, Status, Task } from './types'

function daysFromNow(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
}

export function createSampleData(): AppData {
  const members = [
    { id: 'm1', name: 'Sarah Chen', role: 'Product Manager', email: 'sarah@teamflow.app', color: '#0d9488' },
    { id: 'm2', name: 'Marcus Johnson', role: 'Frontend Developer', email: 'marcus@teamflow.app', color: '#2563eb' },
    { id: 'm3', name: 'Priya Patel', role: 'UX Designer', email: 'priya@teamflow.app', color: '#7c3aed' },
    { id: 'm4', name: 'David Kim', role: 'Backend Developer', email: 'david@teamflow.app', color: '#ea580c' },
    { id: 'm5', name: 'Elena Rossi', role: 'QA Engineer', email: 'elena@teamflow.app', color: '#db2777' },
  ]

  const projects = [
    {
      id: 'p1',
      name: 'Website Redesign',
      description: 'Refresh the marketing site with a new visual identity and faster pages.',
      color: '#0d9488',
      dueDate: daysFromNow(21),
      createdAt: hoursAgo(24 * 20),
    },
    {
      id: 'p2',
      name: 'Mobile App Launch',
      description: 'Ship version 1.0 of the iOS and Android apps to the stores.',
      color: '#2563eb',
      dueDate: daysFromNow(35),
      createdAt: hoursAgo(24 * 15),
    },
    {
      id: 'p3',
      name: 'Q1 Marketing Campaign',
      description: 'Plan and execute the product campaign for the first quarter.',
      color: '#db2777',
      dueDate: daysFromNow(45),
      createdAt: hoursAgo(24 * 10),
    },
    {
      id: 'p4',
      name: 'Payments API Integration',
      description: 'Integrate the billing provider and expose invoices in the dashboard.',
      color: '#ea580c',
      dueDate: daysFromNow(14),
      createdAt: hoursAgo(24 * 8),
    },
  ]

  const t = (
    id: string,
    title: string,
    description: string,
    projectId: string,
    assigneeId: string | null,
    priority: Priority,
    status: Status,
    due: number,
    createdHoursAgo: number,
  ): Task => ({
    id,
    title,
    description,
    projectId,
    assigneeId,
    priority,
    status,
    dueDate: daysFromNow(due),
    createdAt: hoursAgo(createdHoursAgo),
  })

  const tasks: Task[] = [
    t('t1', 'Create new homepage wireframes', 'Low-fidelity layouts for desktop and mobile.', 'p1', 'm3', 'high', 'completed', -3, 400),
    t('t2', 'Build responsive navigation', 'Implement the header and mobile menu components.', 'p1', 'm2', 'medium', 'in-progress', 4, 300),
    t('t3', 'Write copy for About page', 'Draft team story and mission statement.', 'p1', 'm1', 'low', 'todo', 9, 200),
    t('t4', 'Optimize image loading', 'Convert hero images to modern formats and lazy load.', 'p1', 'm2', 'medium', 'in-review', 2, 150),
    t('t5', 'Set up push notifications', 'Configure notification service for both platforms.', 'p2', 'm4', 'high', 'in-progress', 6, 260),
    t('t6', 'Design onboarding screens', 'Three-step onboarding flow with illustrations.', 'p2', 'm3', 'medium', 'completed', -1, 320),
    t('t7', 'Regression test checkout flow', 'Run the full test suite on staging devices.', 'p2', 'm5', 'high', 'todo', 10, 90),
    t('t8', 'Prepare App Store listing', 'Screenshots, description and keywords.', 'p2', 'm1', 'low', 'todo', 20, 60),
    t('t9', 'Define campaign goals and KPIs', 'Agree on target metrics with leadership.', 'p3', 'm1', 'high', 'completed', -5, 500),
    t('t10', 'Create social media assets', 'Banners and post templates for all channels.', 'p3', 'm3', 'medium', 'in-review', 5, 120),
    t('t11', 'Schedule email newsletter', 'Segment audience and schedule three sends.', 'p3', null, 'low', 'todo', 12, 40),
    t('t12', 'Implement webhook handler', 'Process payment events and update invoices.', 'p4', 'm4', 'high', 'in-progress', 3, 180),
    t('t13', 'Write API integration tests', 'Cover success, failure and retry cases.', 'p4', 'm5', 'medium', 'todo', -1, 100),
    t('t14', 'Add invoices table to dashboard', 'List, filter and download invoices.', 'p4', 'm2', 'medium', 'todo', 8, 30),
  ]

  const activities = [
    { id: 'a1', message: 'Marcus Johnson moved "Optimize image loading" to In Review', type: 'move' as const, timestamp: hoursAgo(1) },
    { id: 'a2', message: 'Task "Add invoices table to dashboard" was created', type: 'create' as const, timestamp: hoursAgo(3) },
    { id: 'a3', message: 'Priya Patel completed "Design onboarding screens"', type: 'move' as const, timestamp: hoursAgo(6) },
    { id: 'a4', message: '"Regression test checkout flow" assigned to Elena Rossi', type: 'update' as const, timestamp: hoursAgo(20) },
    { id: 'a5', message: 'Project "Payments API Integration" was created', type: 'create' as const, timestamp: hoursAgo(24 * 8) },
  ]

  return { members, projects, tasks, activities }
}

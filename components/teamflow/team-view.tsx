'use client'

import { useState } from 'react'
import { Mail, Pencil, Plus, Trash2, UserPlus, Users } from 'lucide-react'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Member } from '@/lib/teamflow/types'
import { ActivityFeed } from './activity-feed'
import { MemberDialog } from './member-dialog'
import { ConfirmDialog } from './modal'
import { Avatar, Button, Card, EmptyState } from './ui-bits'

export function TeamView({ onViewMemberTasks }: { onViewMemberTasks: (memberId: string) => void }) {
  const { members, tasks, deleteMember } = useTeamFlow()
  const [dialog, setDialog] = useState<{ open: boolean; member: Member | null }>({ open: false, member: null })
  const [toDelete, setToDelete] = useState<Member | null>(null)

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="flex flex-col gap-4 xl:col-span-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-foreground">
            Team members <span className="font-normal text-muted-foreground">({members.length})</span>
          </h2>
          <Button onClick={() => setDialog({ open: true, member: null })}>
            <UserPlus className="size-4" />
            Add member
          </Button>
        </div>

        {members.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Users className="size-5" />}
              title="No team members"
              description="Add teammates so you can assign tasks to them."
              action={
                <Button onClick={() => setDialog({ open: true, member: null })}>
                  <Plus className="size-4" />
                  Add member
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {members.map((member) => {
              const assigned = tasks.filter((t) => t.assigneeId === member.id)
              const done = assigned.filter((t) => t.status === 'completed').length
              const active = assigned.length - done
              const pct = assigned.length ? Math.round((done / assigned.length) * 100) : 0
              return (
                <Card key={member.id} className="flex flex-col gap-4 p-5">
                  <div className="flex items-start gap-3">
                    <Avatar member={member} size="lg" />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-foreground">{member.name}</h3>
                      <p className="text-sm text-muted-foreground">{member.role || 'Team member'}</p>
                      {member.email && (
                        <a
                          href={`mailto:${member.email}`}
                          className="mt-1 flex items-center gap-1.5 truncate text-xs text-primary hover:underline"
                        >
                          <Mail className="size-3" aria-hidden="true" />
                          {member.email}
                        </a>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDialog({ open: true, member })}
                        aria-label={`Edit ${member.name}`}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setToDelete(member)}
                        className="hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${member.name}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>

                  <dl className="grid grid-cols-3 gap-2 rounded-lg bg-muted/60 p-3 text-center">
                    <div>
                      <dt className="text-xs text-muted-foreground">Assigned</dt>
                      <dd className="text-lg font-semibold text-foreground">{assigned.length}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Active</dt>
                      <dd className="text-lg font-semibold text-foreground">{active}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Done</dt>
                      <dd className="text-lg font-semibold text-primary">{done}</dd>
                    </div>
                  </dl>

                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => onViewMemberTasks(member.id)}>
                      View tasks
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <Card className="h-fit xl:sticky xl:top-6">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold text-foreground">Recent activity</h2>
          <p className="text-sm text-muted-foreground">Latest changes across your workspace</p>
        </div>
        <div className="max-h-[36rem] overflow-y-auto">
          <ActivityFeed limit={20} />
        </div>
      </Card>

      <MemberDialog
        open={dialog.open}
        member={dialog.member}
        onClose={() => setDialog({ open: false, member: null })}
      />
      <ConfirmDialog
        open={toDelete !== null}
        title="Remove team member?"
        message={`${toDelete?.name} will be removed and their tasks will become unassigned.`}
        confirmLabel="Remove member"
        onConfirm={() => toDelete && deleteMember(toDelete.id)}
        onClose={() => setToDelete(null)}
      />
    </div>
  )
}

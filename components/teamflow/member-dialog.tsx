'use client'

import { useState } from 'react'
import { MEMBER_COLORS } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { Member, MemberInput } from '@/lib/teamflow/types'
import { Modal } from './modal'
import { Button, Field, fieldClass } from './ui-bits'

interface MemberDialogProps {
  open: boolean
  member: Member | null
  onClose: () => void
}

export function MemberDialog({ open, member, onClose }: MemberDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={member ? 'Edit team member' : 'Add team member'}>
      <MemberForm member={member} onClose={onClose} />
    </Modal>
  )
}

function MemberForm({ member, onClose }: Omit<MemberDialogProps, 'open'>) {
  const { addMember, updateMember, members } = useTeamFlow()
  const [form, setForm] = useState<MemberInput>(() => ({
    name: member?.name ?? '',
    role: member?.role ?? '',
    email: member?.email ?? '',
    color: member?.color ?? MEMBER_COLORS[members.length % MEMBER_COLORS.length],
  }))

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const input = { ...form, name: form.name.trim(), role: form.role.trim(), email: form.email.trim() }
    if (!input.name) return
    if (member) updateMember(member.id, input)
    else addMember(input)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Full name" htmlFor="member-name">
        <input
          id="member-name"
          required
          maxLength={60}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Alex Morgan"
          className={fieldClass}
        />
      </Field>
      <Field label="Role" htmlFor="member-role">
        <input
          id="member-role"
          maxLength={60}
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          placeholder="e.g. Designer"
          className={fieldClass}
        />
      </Field>
      <Field label="Email" htmlFor="member-email">
        <input
          id="member-email"
          type="email"
          maxLength={100}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="alex@company.com"
          className={fieldClass}
        />
      </Field>
      <div className="mt-2 flex justify-end gap-2 border-t border-border pt-4">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{member ? 'Save changes' : 'Add member'}</Button>
      </div>
    </form>
  )
}

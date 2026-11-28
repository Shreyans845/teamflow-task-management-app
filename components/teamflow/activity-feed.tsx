'use client'

import { ArrowRightLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { timeAgo } from '@/lib/teamflow/constants'
import { useTeamFlow } from '@/lib/teamflow/store'
import type { ActivityType } from '@/lib/teamflow/types'

const ICONS: Record<ActivityType, { icon: typeof Plus; className: string }> = {
  create: { icon: Plus, className: 'bg-teal-50 text-teal-700' },
  update: { icon: Pencil, className: 'bg-sky-50 text-sky-700' },
  move: { icon: ArrowRightLeft, className: 'bg-amber-50 text-amber-700' },
  delete: { icon: Trash2, className: 'bg-rose-50 text-rose-700' },
}

export function ActivityFeed({ limit }: { limit?: number }) {
  const { activities } = useTeamFlow()
  const items = limit ? activities.slice(0, limit) : activities

  if (items.length === 0) {
    return <p className="px-5 py-8 text-center text-sm text-muted-foreground">No activity yet.</p>
  }

  return (
    <ol className="flex flex-col">
      {items.map((activity) => {
        const { icon: Icon, className } = ICONS[activity.type]
        return (
          <li key={activity.id} className="flex gap-3 border-b border-border px-5 py-3 last:border-b-0">
            <span className={cn('mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full', className)}>
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm leading-snug text-foreground text-pretty">{activity.message}</p>
              <time dateTime={activity.timestamp} className="text-xs text-muted-foreground">
                {timeAgo(activity.timestamp)}
              </time>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

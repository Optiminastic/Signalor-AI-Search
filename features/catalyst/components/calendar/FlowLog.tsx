import { describeActivity } from '@/features/catalyst/agent-activity-log'
import { formatWhen } from '@/features/catalyst/agent-runs'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'

interface FlowLogProps {
  entries: ActivityEntry[]
}

/** What the agent logged for this task, newest first, in the Activity log's own words. */
export function FlowLog({ entries }: FlowLogProps): JSX.Element {
  if (entries.length === 0) {
    return (
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">Nothing logged for this task yet.</p>
    )
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {entries.map(entry => {
        const line = describeActivity(entry)
        return (
          <li key={entry.id} className="flex flex-col gap-0.5">
            <span className="text-[13px] text-[var(--cat-ink)]">{line.title}</span>
            <span className="text-[12px] text-[var(--cat-ink-3)]">
              {formatWhen(entry.createdAt)}
              {line.detail ? ` · ${line.detail}` : ''}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

import { describeActivity } from '@/features/catalyst/agent-activity-log'
import { formatWhen } from '@/features/catalyst/agent-runs'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'

interface UpdatesTimelineProps {
  entries: ActivityEntry[]
  /** Shown when there is nothing to list. */
  empty: string
}

/** The agent's log as a dotted timeline, newest first; the newest dot is lit. */
export function UpdatesTimeline({ entries, empty }: UpdatesTimelineProps): JSX.Element {
  if (entries.length === 0) {
    return <p className="text-[12.5px] text-[var(--cat-ink-3)]">{empty}</p>
  }
  return (
    <ol className="flex flex-col">
      {entries.map((entry, index) => {
        const line = describeActivity(entry)
        const last = index === entries.length - 1
        return (
          <li key={entry.id} className="flex gap-3">
            <span className="flex flex-col items-center pt-1">
              <span
                aria-hidden
                className={`size-2.5 shrink-0 rounded-full ${
                  index === 0 ? 'bg-[#e04a3d] ring-4 ring-[#e04a3d]/15' : 'bg-[var(--cat-ink-3)]/40'
                }`}
              />
              {!last && <span aria-hidden className="my-1 w-px flex-1 bg-[var(--cat-border)]" />}
            </span>
            <span className={`flex min-w-0 flex-col ${last ? '' : 'pb-4'}`}>
              <span className="text-[13px] font-medium text-[var(--cat-ink)]">{line.title}</span>
              <span className="text-[12px] text-[var(--cat-ink-3)]">
                {formatWhen(entry.createdAt)}
                {line.detail ? ` · ${line.detail}` : ''}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

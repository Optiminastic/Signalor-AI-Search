import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { describeActivity, type ActivityLine } from '@/features/catalyst/agent-activity-log'
import { formatWhen } from '@/features/catalyst/agent-runs'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'

const DOT: Record<ActivityLine['tone'], string> = {
  neutral: 'bg-[var(--cat-ink-3)]',
  success: 'bg-success',
  attention: 'bg-warning',
  danger: 'bg-destructive',
}

interface HomeActivityProps {
  entries: ActivityEntry[]
  activityHref: string
}

function ActivityRow({ entry }: { entry: ActivityEntry }): JSX.Element {
  const line = describeActivity(entry)
  return (
    <li className="flex items-start gap-3 px-4 py-2.5">
      <span aria-hidden className={`mt-[7px] size-2 shrink-0 rounded-full ${DOT[line.tone]}`} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] text-[var(--cat-ink)]">{line.title}</span>
        <span className="block text-[11.5px] text-[var(--cat-ink-3)]">
          {formatWhen(entry.createdAt)}
        </span>
      </span>
    </li>
  )
}

/** The agent's latest actions, in the Activity log's own words. */
export function HomeActivity({ entries, activityHref }: HomeActivityProps): JSX.Element {
  return (
    <section className="flex flex-col rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/85">
      <header className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <h2 className="text-[13.5px] font-semibold text-[var(--cat-ink)]">Recent activity</h2>
        <Link
          href={activityHref}
          className="flex items-center gap-1 text-[12px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          See all <ArrowRight size={12} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      </header>
      {entries.length === 0 ? (
        <p className="px-4 pb-4 text-[12.5px] text-[var(--cat-ink-3)]">
          Nothing yet. The agent logs everything it does here.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--cat-border)]">
          {entries.map(entry => (
            <ActivityRow key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </section>
  )
}

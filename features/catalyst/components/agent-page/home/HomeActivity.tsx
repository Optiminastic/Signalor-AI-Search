'use client'

import {
  Activity,
  CircleCheck,
  CircleDot,
  CircleX,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'

import { describeActivity, type ActivityLine } from '@/features/catalyst/agent-activity-log'
import { splitTitle, timeAgo } from '@/features/catalyst/components/agent-page/home/home-model'
import { HomePanel, HomePanelEmpty } from '@/features/catalyst/components/agent-page/home/HomePanel'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'

const TONE_ICON: Record<ActivityLine['tone'], { icon: LucideIcon; className: string }> = {
  neutral: { icon: CircleDot, className: 'text-[var(--cat-ink-3)]' },
  success: { icon: CircleCheck, className: 'text-success' },
  attention: { icon: TriangleAlert, className: 'text-warning' },
  danger: { icon: CircleX, className: 'text-destructive' },
}

interface HomeActivityProps {
  entries: ActivityEntry[]
  onOpenActivity: () => void
}

interface ActivityRowProps {
  entry: ActivityEntry
  onOpen: () => void
  now: number
}

function ActivityRow({ entry, onOpen, now }: ActivityRowProps): JSX.Element {
  const line = describeActivity(entry)
  const { lead, subject } = splitTitle(line.title)
  const tone = TONE_ICON[line.tone]
  const Icon = tone.icon
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-[var(--cat-hover)] focus-visible:bg-[var(--cat-hover)] focus-visible:outline-none"
    >
      <Icon
        size={16}
        strokeWidth={1.9}
        aria-hidden="true"
        className={`shrink-0 ${tone.className}`}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] text-[var(--cat-ink)]">{lead || subject}</span>
        {lead && (
          <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">{subject}</span>
        )}
      </span>
      <time
        dateTime={entry.createdAt}
        className="shrink-0 text-[11.5px] text-[var(--cat-ink-3)] tabular-nums"
      >
        {timeAgo(entry.createdAt, now)}
      </time>
    </button>
  )
}

/** The agent's latest actions, in the Activity log's own words. */
export function HomeActivity({ entries, onOpenActivity }: HomeActivityProps): JSX.Element {
  // Read once per mount: relative times don't need to tick while the page is open.
  const [now] = useState(() => Date.now())
  return (
    <HomePanel
      title="Recent activity"
      icon={Activity}
      link={{ label: 'See all', onClick: onOpenActivity }}
    >
      {entries.length === 0 ? (
        <HomePanelEmpty>Nothing yet. Everything the agent does shows up here.</HomePanelEmpty>
      ) : (
        <div className="py-1.5">
          {entries.map(entry => (
            <ActivityRow key={entry.id} entry={entry} onOpen={onOpenActivity} now={now} />
          ))}
        </div>
      )}
    </HomePanel>
  )
}

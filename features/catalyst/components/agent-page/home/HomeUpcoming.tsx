import { CalendarDays } from 'lucide-react'
import Link from 'next/link'

import { channelMeta, TYPE_LABEL, taskType } from '@/features/catalyst/calendar/calendar-model'
import {
  groupByDay,
  splitTitle,
  taskSubline,
} from '@/features/catalyst/components/agent-page/home/home-model'
import { HomePanel, HomePanelEmpty } from '@/features/catalyst/components/agent-page/home/HomePanel'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

interface HomeUpcomingProps {
  tasks: CalendarTask[]
  today: string
  calendarHref: string
}

const ROW =
  'flex items-center gap-3 px-4 py-2 transition-colors hover:bg-[var(--cat-hover)] focus-visible:bg-[var(--cat-hover)] focus-visible:outline-none'

function TaskRow({ task, href }: { task: CalendarTask; href: string }): JSX.Element {
  const { lead, subject } = splitTitle(task.title)
  const meta = channelMeta(task.channel)
  const type = TYPE_LABEL[taskType(task.channel)]
  const subline = taskSubline(lead, meta.label, type)
  return (
    <Link href={href} className={ROW}>
      <span
        aria-hidden
        className={`h-8 w-[3px] shrink-0 rounded-full ${task.working ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: meta.color }}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] text-[var(--cat-ink)]">{subject}</span>
        {subline && (
          <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">{subline}</span>
        )}
      </span>
      <span className="shrink-0 rounded-full border border-[var(--cat-border)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--cat-ink-2)]">
        {type}
      </span>
    </Link>
  )
}

/** The next tasks on the Calendar under day headings, what the agent is on now first. */
export function HomeUpcoming({ tasks, today, calendarHref }: HomeUpcomingProps): JSX.Element {
  const groups = groupByDay(tasks, today)
  return (
    <HomePanel
      title="Coming up"
      icon={CalendarDays}
      link={{ label: 'Calendar', href: calendarHref }}
    >
      {groups.length === 0 ? (
        <HomePanelEmpty>Nothing scheduled yet. The next plan fills this in.</HomePanelEmpty>
      ) : (
        <div className="py-1.5">
          {groups.map(group => (
            <div key={group.day}>
              <p className="flex items-center gap-1.5 px-4 pt-2 pb-1 text-[10.5px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
                {group.day === 'now' && (
                  <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-[#e04a3d]" />
                )}
                {group.label}
              </p>
              {group.tasks.map(task => (
                <TaskRow key={task.id} task={task} href={calendarHref} />
              ))}
            </div>
          ))}
        </div>
      )}
    </HomePanel>
  )
}

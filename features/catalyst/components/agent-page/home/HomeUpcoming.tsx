import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { channelMeta, typeLine } from '@/features/catalyst/calendar/calendar-model'
import { dayWord } from '@/features/catalyst/components/agent-page/home/home-model'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

interface HomeUpcomingProps {
  tasks: CalendarTask[]
  today: string
  calendarHref: string
}

/** The next tasks on the Calendar, what the agent is on right now first. */
export function HomeUpcoming({ tasks, today, calendarHref }: HomeUpcomingProps): JSX.Element {
  return (
    <section className="flex flex-col rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/85">
      <header className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <h2 className="text-[13.5px] font-semibold text-[var(--cat-ink)]">Coming up</h2>
        <Link
          href={calendarHref}
          className="flex items-center gap-1 text-[12px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          Calendar <ArrowRight size={12} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      </header>
      {tasks.length === 0 ? (
        <p className="px-4 pb-4 text-[12.5px] text-[var(--cat-ink-3)]">Nothing scheduled yet.</p>
      ) : (
        <ul className="divide-y divide-[var(--cat-border)]">
          {tasks.map(task => (
            <li key={task.id} className="flex items-start gap-3 px-4 py-2.5">
              <span
                aria-hidden
                className={`mt-[7px] size-2 shrink-0 rounded-full ${task.working ? 'animate-pulse' : ''}`}
                style={{ backgroundColor: channelMeta(task.channel).color }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] text-[var(--cat-ink)]">
                  {task.title}
                </span>
                <span className="block text-[11.5px] text-[var(--cat-ink-3)]">
                  {task.working ? 'Working on it now' : dayWord(task.scheduledFor, today)} ·{' '}
                  {typeLine(task.channel)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

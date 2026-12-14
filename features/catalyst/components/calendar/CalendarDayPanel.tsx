'use client'

import { dayLabel } from '@/features/catalyst/calendar/calendar-model'
import { CalendarTaskRow } from '@/features/catalyst/components/calendar/CalendarTaskRow'
import type { PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

interface CalendarDayPanelProps {
  iso: string
  tasks: CalendarTask[]
  actions: {
    agentHref: string
    busyTaskId: number | null
    onSetStatus: (taskId: number, status: PlanTaskChoice) => void
    /** Opens the task's flow. */
    onOpen: (taskId: number) => void
  }
}

/** The selected day's tasks in full, with skip/restore and a link to review drafts. */
export function CalendarDayPanel({ iso, tasks, actions }: CalendarDayPanelProps): JSX.Element {
  return (
    <section aria-label={`Tasks on ${dayLabel(iso)}`} className="flex flex-col">
      <h2 className="text-[14px] font-semibold text-[var(--cat-ink)]">{dayLabel(iso)}</h2>
      {tasks.length === 0 ? (
        <p className="py-3 text-[12.5px] text-[var(--cat-ink-3)]">Nothing planned on this day.</p>
      ) : (
        <ul className="divide-y divide-[var(--cat-border)]">
          {tasks.map(task => (
            <CalendarTaskRow
              key={task.id}
              task={task}
              busy={actions.busyTaskId === task.id}
              agentHref={actions.agentHref}
              onSetStatus={actions.onSetStatus}
              onOpen={actions.onOpen}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

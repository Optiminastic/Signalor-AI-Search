import { channelMeta, statusMeta, typeLine } from '@/features/catalyst/calendar/calendar-model'
import { BRAND } from '@/features/catalyst/constants'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

interface CalendarTaskChipProps {
  task: CalendarTask
}

/** One task inside a day cell: a channel-coloured dot and the title. Skipped tasks are struck through. */
export function CalendarTaskChip({ task }: CalendarTaskChipProps): JSX.Element {
  const channel = channelMeta(task.channel)
  const skipped = task.status === 'skipped'
  return (
    <span
      title={`${typeLine(task.channel)}: ${task.title} (${task.working ? 'the agent is working on it now' : statusMeta(task.status).label})`}
      className="flex min-w-0 items-center gap-1.5 rounded-md bg-[var(--cat-hover)] px-1.5 py-1 text-[11.5px] leading-tight text-[var(--cat-ink)]"
    >
      <span
        aria-hidden
        className={`size-1.5 shrink-0 rounded-full ${task.working ? 'animate-pulse ring-2 ring-[#e04a3d]/30' : ''}`}
        style={{ backgroundColor: task.working ? BRAND : channel.color }}
      />
      <span className={`truncate ${skipped ? 'text-[var(--cat-ink-3)] line-through' : ''}`}>
        {task.title}
      </span>
    </span>
  )
}

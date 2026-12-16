import { channelMeta, statusMeta, typeLine } from '@/features/catalyst/calendar/calendar-model'
import { BRAND } from '@/features/catalyst/constants'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

interface CalendarTaskChipProps {
  task: CalendarTask
  /** Show the whole title over several lines (the week has room); else cut it to one line. */
  wrap?: boolean
  /** Opens the task's details. */
  onOpen: (taskId: number) => void
}

/** A soft tint of the chip's own colour, so every channel reads the same on light and dark. */
function tint(color: string): string {
  return `color-mix(in srgb, ${color} 11%, transparent)`
}

/** One task inside a day cell: a channel-tinted pill with a dot and the title; pressing it opens the task. */
export function CalendarTaskChip({
  task,
  wrap = false,
  onOpen,
}: CalendarTaskChipProps): JSX.Element {
  const color = task.working ? BRAND : channelMeta(task.channel).color
  const skipped = task.status === 'skipped'
  const state = task.working ? 'the agent is working on it now' : statusMeta(task.status).label
  return (
    <button
      type="button"
      onClick={() => onOpen(task.id)}
      title={`${typeLine(task.channel)}: ${task.title} (${state})`}
      className={`flex min-w-0 gap-1.5 rounded-lg ${wrap ? 'items-start' : 'items-center'} relative z-10 w-full px-2 py-[5px] text-left text-[11px] leading-tight font-medium text-[var(--cat-ink)] transition-[filter] hover:brightness-95 focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none dark:hover:brightness-125`}
      style={{ backgroundColor: tint(color) }}
    >
      <span
        aria-hidden
        className={`size-1.5 shrink-0 rounded-full ${wrap ? 'mt-[3px]' : ''} ${task.working ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: color }}
      />
      <span
        className={`${wrap ? '[overflow-wrap:anywhere]' : 'truncate'} ${skipped ? 'text-[var(--cat-ink-3)] line-through' : ''}`}
      >
        {task.title}
      </span>
    </button>
  )
}

import {
  channelMeta,
  taskType,
  typeLine,
  TYPE_LABEL,
} from '@/features/catalyst/calendar/calendar-model'
import { taskSite } from '@/features/catalyst/calendar/calendar-view-model'
import { TYPE_ICON } from '@/features/catalyst/components/calendar/CalendarActivityCard'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

/** The task's icon, title, type and site, and its type as a coloured pill. */
export function TaskDetailHeader({ task }: { task: CalendarTask }): JSX.Element {
  const type = taskType(task.channel)
  const Icon = TYPE_ICON[type]
  const color = channelMeta(task.channel).color
  const site = taskSite(task)
  return (
    <div className="flex items-start gap-4">
      <span
        aria-hidden
        className="grid size-16 shrink-0 place-items-center rounded-2xl"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`, color }}
      >
        <Icon size={28} strokeWidth={1.8} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
        <h2
          className={`text-[22px] leading-tight font-semibold tracking-tight text-[var(--cat-ink)] ${task.status === 'skipped' ? 'line-through' : ''}`}
        >
          {task.title}
        </h2>
        <p className="truncate text-[14px] text-[var(--cat-ink-3)]">
          {typeLine(task.channel)}
          {site ? ` · ${site}` : ''}
        </p>
      </div>
      <span
        className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`, color }}
      >
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        {TYPE_LABEL[type]}
      </span>
    </div>
  )
}

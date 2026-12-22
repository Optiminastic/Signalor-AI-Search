import {
  channelMeta,
  taskType,
  typeLine,
  type TaskType,
} from '@/features/catalyst/calendar/calendar-model'
import { taskSite } from '@/features/catalyst/calendar/calendar-view-model'
import { CalendarActivityStatus } from '@/features/catalyst/components/calendar/CalendarActivityStatus'
import { BRAND } from '@/features/catalyst/constants'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'
import { ChevronRight, FileText, Megaphone, MessageCircle, Sparkles, Wrench } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

export const TYPE_ICON: Record<TaskType, LucideIcon> = {
  content: FileText,
  outreach: Megaphone,
  social: MessageCircle,
  fixes: Wrench,
  other: Sparkles,
}

interface CalendarActivityCardProps {
  task: CalendarTask
  /** Opens the task's flow (next step, stages, draft history, agent log). */
  onOpen: (taskId: number) => void
}

/** One scheduled activity: what it is, where it points, its state; pressing it opens its flow. */
export function CalendarActivityCard({ task, onOpen }: CalendarActivityCardProps): JSX.Element {
  const Icon = TYPE_ICON[taskType(task.channel)]
  const color = task.working ? BRAND : channelMeta(task.channel).color
  const site = taskSite(task)
  return (
    <button
      type="button"
      onClick={() => onOpen(task.id)}
      className="group flex w-full items-start gap-3 rounded-xl bg-[var(--cat-canvas)] p-3.5 text-left transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
    >
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-lg"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`, color }}
      >
        <Icon size={17} strokeWidth={2} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={`truncate text-[14px] font-semibold text-[var(--cat-ink)] ${task.status === 'skipped' ? 'line-through' : ''}`}
        >
          {task.title}
        </span>
        <span className="truncate text-[12.5px] text-[var(--cat-ink-3)]">
          {typeLine(task.channel)}
          {site ? ` · ${site}` : ''}
        </span>
        <span className="mt-1.5">
          <CalendarActivityStatus task={task} />
        </span>
      </span>
      <ChevronRight
        size={16}
        aria-hidden
        className="mt-3 shrink-0 text-[var(--cat-ink-3)] transition-transform group-hover:translate-x-0.5"
      />
    </button>
  )
}

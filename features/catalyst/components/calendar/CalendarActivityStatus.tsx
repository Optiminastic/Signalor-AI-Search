import { statusMeta, type StatusTone } from '@/features/catalyst/calendar/calendar-model'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'
import { AlertTriangle, CheckCircle2, Loader2, Timer, XCircle } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

/** Same tints as the Plan and Signals pills; the word always carries the meaning, not the colour. */
const LOOK: Record<StatusTone, { className: string; icon: LucideIcon }> = {
  neutral: {
    className:
      'border border-[var(--cat-control-border)] bg-[var(--cat-card)] text-[var(--cat-ink)]',
    icon: Timer,
  },
  waiting: {
    className: 'bg-[#fef3c7] text-[#92400e] dark:bg-[#2b2210] dark:text-[#fbbf24]',
    icon: AlertTriangle,
  },
  progress: {
    className: 'bg-[#e0ecff] text-[#1d4ed8] dark:bg-[#18233b] dark:text-[#93c5fd]',
    icon: Loader2,
  },
  success: {
    className: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
    icon: CheckCircle2,
  },
  danger: {
    className: 'bg-[#fdecec] text-[#b42318] dark:bg-[#2d1414] dark:text-[#f87171]',
    icon: XCircle,
  },
  closed: {
    className: 'border border-[var(--cat-control-border)] text-[var(--cat-ink-3)]',
    icon: XCircle,
  },
}

const PILL =
  'inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium'

/** A task's state on its card: "Agent working…" while the agent is on it, else its status. */
export function CalendarActivityStatus({ task }: { task: CalendarTask }): JSX.Element {
  if (task.working) {
    return (
      <span className={`${PILL} bg-[#e04a3d]/10 text-[#e04a3d]`}>
        <Loader2 size={13} aria-hidden className="animate-spin" />
        Agent working…
      </span>
    )
  }
  const meta = statusMeta(task.status)
  const { className, icon: Icon } = LOOK[meta.tone]
  return (
    <span className={`${PILL} ${className}`}>
      <Icon size={13} aria-hidden className={meta.tone === 'progress' ? 'animate-spin' : ''} />
      {meta.label}
    </span>
  )
}

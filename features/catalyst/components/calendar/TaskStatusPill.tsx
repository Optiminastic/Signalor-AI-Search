import { statusMeta, type StatusTone } from '@/features/catalyst/calendar/calendar-model'

/** Same tints as the Plan and Signals pills; the word always carries the meaning, not the colour. */
const LOOK: Record<StatusTone, string> = {
  neutral: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
  waiting: 'bg-[#fef3c7] text-[#92400e] dark:bg-[#2b2210] dark:text-[#fbbf24]',
  progress: 'bg-[#e0ecff] text-[#1d4ed8] dark:bg-[#18233b] dark:text-[#93c5fd]',
  success: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
  danger: 'bg-[#fdecec] text-[#b42318] dark:bg-[#2d1414] dark:text-[#f87171]',
  closed: 'border border-[var(--cat-control-border)] text-[var(--cat-ink-3)]',
}

interface TaskStatusPillProps {
  status: string
}

/** A calendar task's status as a small tinted pill. */
export function TaskStatusPill({ status }: TaskStatusPillProps): JSX.Element {
  const meta = statusMeta(status)
  return (
    <span
      className={`inline-flex shrink-0 rounded-md px-2 py-0.5 text-[11.5px] font-medium ${LOOK[meta.tone]}`}
    >
      {meta.label}
    </span>
  )
}

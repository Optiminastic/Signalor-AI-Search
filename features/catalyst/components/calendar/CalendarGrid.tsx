import type { CalendarWeek } from '@/features/catalyst/calendar/calendar-model'
import { CalendarDayCell } from '@/features/catalyst/components/calendar/CalendarDayCell'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

/** Chips per day before "+N more" in the month; a week has room for every task. */
const MONTH_CHIPS = 2
const WEEK_CHIPS = 50

interface CalendarGridProps {
  weeks: CalendarWeek[]
  selectedDay: string | null
  onSelectDay: (iso: string) => void
  onOpenTask: (taskId: number) => void
  /** One week shows taller days with every task in them. */
  compact: boolean
}

/**
 * The month (or one week) as a Monday-first grid. On small screens it collapses to
 * a list of only the days that have tasks, each labelled with its weekday.
 */
export function CalendarGrid(props: CalendarGridProps): JSX.Element {
  const { weeks, selectedDay, onSelectDay, onOpenTask, compact } = props
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <div className="hidden grid-cols-7 bg-[var(--cat-canvas)] md:grid">
        {WEEKDAYS.map(day => (
          <span
            key={day}
            className="py-2.5 text-center text-[13px] font-medium text-[var(--cat-ink-2)]"
          >
            {day}
          </span>
        ))}
      </div>
      <div
        className={`grid flex-1 grid-cols-1 gap-px border-t border-[var(--cat-card-border)] bg-[var(--cat-card-border)] md:grid-cols-7 ${
          compact ? '' : 'md:min-h-[440px]'
        }`}
      >
        {weeks.flat().map(day => (
          <CalendarDayCell
            key={day.iso}
            day={day}
            selected={day.iso === selectedDay}
            onSelect={onSelectDay}
            onOpenTask={onOpenTask}
            visible={compact ? MONTH_CHIPS : WEEK_CHIPS}
          />
        ))}
      </div>
    </div>
  )
}

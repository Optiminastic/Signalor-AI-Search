import type { CalendarWeek } from '@/features/catalyst/calendar/calendar-model'
import { CalendarDayCell } from '@/features/catalyst/components/calendar/CalendarDayCell'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

interface CalendarGridProps {
  weeks: CalendarWeek[]
  selectedDay: string | null
  onSelectDay: (iso: string) => void
}

/**
 * The month plan as a Monday-first grid. On small screens it collapses to a list
 * of only the days that have tasks, each labelled with its weekday.
 */
export function CalendarGrid({ weeks, selectedDay, onSelectDay }: CalendarGridProps): JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--cat-border)]">
      <div className="hidden grid-cols-7 border-b border-[var(--cat-border)] bg-[var(--cat-canvas)] md:grid">
        {WEEKDAYS.map(day => (
          <span
            key={day}
            className="px-2 py-1.5 text-[11.5px] font-medium tracking-wide text-[var(--cat-ink-3)] uppercase"
          >
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-px bg-[var(--cat-border)] md:grid-cols-7">
        {weeks.flat().map(day => (
          <CalendarDayCell
            key={day.iso}
            day={day}
            selected={day.iso === selectedDay}
            onSelect={onSelectDay}
          />
        ))}
      </div>
    </div>
  )
}

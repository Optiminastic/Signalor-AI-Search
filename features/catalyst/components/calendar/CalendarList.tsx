import type { CalendarWeek } from '@/features/catalyst/calendar/calendar-model'
import { shortDayLabel } from '@/features/catalyst/calendar/calendar-view-model'
import { CalendarActivityCard } from '@/features/catalyst/components/calendar/CalendarActivityCard'

interface CalendarListProps {
  weeks: CalendarWeek[]
  /** "December 2026", for the empty message. */
  title: string
  onOpen: (taskId: number) => void
}

/** The period on screen as an agenda: only the days with work, in order. */
export function CalendarList({ weeks, title, onOpen }: CalendarListProps): JSX.Element {
  const days = weeks.flat().filter(d => d.inView && d.tasks.length > 0)
  if (days.length === 0) {
    return (
      <p className="rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 py-12 text-center text-[13px] text-[var(--cat-ink-3)]">
        Nothing planned in {title}.
      </p>
    )
  }
  return (
    <ol className="flex flex-col gap-3">
      {days.map(day => (
        <li
          key={day.iso}
          className={`flex flex-col gap-3 rounded-2xl border bg-[var(--cat-card)] p-4 md:flex-row md:gap-6 ${
            day.isToday ? 'border-[#e04a3d]/50' : 'border-[var(--cat-card-border)]'
          }`}
        >
          <div className="flex shrink-0 items-center gap-2 md:w-[180px] md:flex-col md:items-start md:gap-1">
            <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">
              {shortDayLabel(day.iso)}
            </h3>
            <span className="text-[12.5px] text-[var(--cat-ink-3)]">
              {day.isToday ? 'Today · ' : ''}
              {day.tasks.length} activit{day.tasks.length === 1 ? 'y' : 'ies'}
            </span>
          </div>
          <ul className="grid min-w-0 flex-1 gap-2.5 lg:grid-cols-2">
            {day.tasks.map(task => (
              <li key={task.id}>
                <CalendarActivityCard task={task} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

import { dayLabel, type CalendarDay } from '@/features/catalyst/calendar/calendar-model'
import { CalendarTaskChip } from '@/features/catalyst/components/calendar/CalendarTaskChip'
import { RefreshCw } from '@/lib/icons'

/** How many task chips a day shows before "+N more". */
const VISIBLE_TASKS = 3

interface CalendarDayCellProps {
  day: CalendarDay
  selected: boolean
  onSelect: (iso: string) => void
}

function cellTone(day: CalendarDay, selected: boolean): string {
  if (selected) return 'bg-[var(--cat-card)] ring-2 ring-[#e04a3d] ring-inset'
  if (!day.inPlan) return 'bg-[var(--cat-canvas)] text-[var(--cat-ink-3)]'
  return 'bg-[var(--cat-card)] hover:bg-[var(--cat-hover)]'
}

function DayNumber({ day }: { day: CalendarDay }): JSX.Element {
  return (
    <span className="flex items-center justify-between gap-2">
      {/* Weekday names are in the grid header on wide screens; the list view needs them inline. */}
      <span className="text-[12px] text-[var(--cat-ink-3)] md:hidden">{dayLabel(day.iso)}</span>
      <span
        className={`inline-flex size-6 items-center justify-center rounded-full text-[12px] font-medium tabular-nums ${
          day.isToday ? 'bg-[#e04a3d] text-white' : 'text-[var(--cat-ink-2)]'
        }`}
      >
        {day.dayOfMonth}
      </span>
    </span>
  )
}

/** One day of the month plan: its date and the first few tasks; selecting it opens the day's details. */
export function CalendarDayCell({ day, selected, onSelect }: CalendarDayCellProps): JSX.Element {
  const hidden = day.tasks.length - VISIBLE_TASKS
  const label = `${dayLabel(day.iso)}, ${day.tasks.length} task${day.tasks.length === 1 ? '' : 's'}`
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      disabled={!day.inPlan}
      onClick={() => onSelect(day.iso)}
      className={`flex min-h-[112px] min-w-0 flex-col gap-1 p-1.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none focus-visible:ring-inset disabled:cursor-default ${cellTone(day, selected)} ${
        day.tasks.length + day.routines.length === 0 ? 'max-md:hidden' : ''
      }`}
    >
      <DayNumber day={day} />
      {day.routines.map(title => (
        <span
          key={title}
          title={`${title}: the agent does this by itself every week`}
          className="flex min-w-0 items-center gap-1 rounded-md border border-dashed border-[var(--cat-border)] px-1.5 py-1 text-[11.5px] leading-tight text-[var(--cat-ink-2)]"
        >
          <RefreshCw size={10} strokeWidth={2.2} aria-hidden className="shrink-0" />
          <span className="truncate">{title}</span>
        </span>
      ))}
      {day.tasks.slice(0, VISIBLE_TASKS).map(task => (
        <CalendarTaskChip key={task.id} task={task} />
      ))}
      {hidden > 0 && (
        <span className="px-1.5 text-[11.5px] font-medium text-[var(--cat-ink-3)]">
          +{hidden} more
        </span>
      )}
    </button>
  )
}

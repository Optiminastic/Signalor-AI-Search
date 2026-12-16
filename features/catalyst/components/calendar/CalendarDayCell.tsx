import { dayLabel, type CalendarDay } from '@/features/catalyst/calendar/calendar-model'
import { CalendarTaskChip } from '@/features/catalyst/components/calendar/CalendarTaskChip'
import { RefreshCw } from '@/lib/icons'

/** More chips than a month cell holds means the roomy week layout. */
const MONTH_LIMIT = 3

interface CalendarDayCellProps {
  day: CalendarDay
  selected: boolean
  onSelect: (iso: string) => void
  onOpenTask: (taskId: number) => void
  /** Chips shown before "+N more": a few in the month, all of them in the week. */
  visible: number
}

function cellTone(day: CalendarDay, selected: boolean): string {
  if (selected)
    return 'rounded-lg bg-[color-mix(in_srgb,#e04a3d_7%,var(--cat-card))] ring-1 ring-[#e04a3d]/60 ring-inset'
  if (!day.inView) return 'bg-[var(--cat-card)]'
  return day.inPlan ? 'bg-[var(--cat-card)] hover:bg-[var(--cat-hover)]' : 'bg-[var(--cat-card)]'
}

function DayNumber({ day }: { day: CalendarDay }): JSX.Element {
  let tone = 'text-[var(--cat-ink-3)] opacity-60'
  if (day.isToday) tone = 'bg-[#e04a3d] text-white'
  else if (day.inView) tone = 'text-[var(--cat-ink)]'
  return (
    <span className="flex items-center justify-between gap-2">
      <span
        className={`inline-flex size-[22px] items-center justify-center rounded-full text-[12.5px] font-semibold ${tone}`}
      >
        {day.dayOfMonth}
      </span>
      {/* Weekday names are in the grid header on wide screens; the list view needs them inline. */}
      <span className="text-[12px] text-[var(--cat-ink-3)] md:hidden">{dayLabel(day.iso)}</span>
    </span>
  )
}

function RoutineChip({ title }: { title: string }): JSX.Element {
  return (
    <span
      title={`${title}: the agent does this by itself every week`}
      className="flex min-w-0 items-center gap-1 rounded-lg border border-dashed border-[var(--cat-control-border)] px-2 py-[4px] text-[11px] leading-tight text-[var(--cat-ink-2)]"
    >
      <RefreshCw size={10} strokeWidth={2.2} aria-hidden className="shrink-0" />
      <span className="truncate">{title}</span>
    </span>
  )
}

/** Shown on hover over an empty day of the plan, so an empty cell still answers "anything here?". */
function NoTasks(): JSX.Element {
  return (
    <span
      aria-hidden
      className="pointer-events-none relative mx-auto mt-auto mb-2 hidden w-[85%] rounded-full border border-[var(--cat-control-border)] bg-[var(--cat-card)] py-[3px] text-center text-[11px] text-[var(--cat-ink-3)] md:group-focus-within:block md:group-hover:block"
    >
      no tasks
    </span>
  )
}

interface CellContentProps {
  day: CalendarDay
  visible: number
  onOpenTask: (taskId: number) => void
}

function CellContent({ day, visible, onOpenTask }: CellContentProps): JSX.Element {
  const hidden = day.tasks.length - visible
  const empty = day.tasks.length + day.routines.length === 0
  return (
    <>
      <DayNumber day={day} />
      {day.routines.map(title => (
        <RoutineChip key={title} title={title} />
      ))}
      {day.tasks.slice(0, visible).map(task => (
        <CalendarTaskChip
          key={task.id}
          task={task}
          wrap={visible > MONTH_LIMIT}
          onOpen={onOpenTask}
        />
      ))}
      {hidden > 0 && (
        <span className="px-2 text-[11px] font-medium text-[var(--cat-ink-3)]">+{hidden} more</span>
      )}
      {empty && day.inPlan && !day.isPast && <NoTasks />}
    </>
  )
}

/**
 * One day. The whole cell is a button that opens the day in the side panel; each task
 * chip sits above it as its own button that opens the task (buttons can't nest).
 */
export function CalendarDayCell(props: CalendarDayCellProps): JSX.Element {
  const { day, selected, onSelect } = props
  const empty = day.tasks.length + day.routines.length === 0
  const label = `${dayLabel(day.iso)}, ${day.tasks.length} task${day.tasks.length === 1 ? '' : 's'}`
  return (
    <div
      className={`group relative flex h-full min-h-[96px] min-w-0 flex-col gap-1 p-2 transition-colors ${cellTone(day, selected)} ${
        empty ? 'max-md:hidden' : ''
      }`}
    >
      <button
        type="button"
        aria-label={label}
        aria-pressed={selected}
        disabled={!day.inPlan}
        onClick={() => onSelect(day.iso)}
        className="absolute inset-0 rounded-[inherit] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none focus-visible:ring-inset disabled:cursor-default"
      />
      <CellContent day={day} visible={props.visible} onOpenTask={props.onOpenTask} />
    </div>
  )
}

import { shortDayLabel } from '@/features/catalyst/calendar/calendar-view-model'
import { CalendarActivityCard } from '@/features/catalyst/components/calendar/CalendarActivityCard'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'
import { RefreshCw, X } from '@/lib/icons'

interface CalendarDayPanelProps {
  day: { iso: string; isToday: boolean; tasks: CalendarTask[]; routines: string[] }
  onOpen: (taskId: number) => void
  onClose: () => void
}

function PanelHeader({ day, onClose }: Omit<CalendarDayPanelProps, 'onOpen'>): JSX.Element {
  const count = day.tasks.length
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h2 className="truncate text-[17px] font-semibold text-[var(--cat-ink)]">
            {shortDayLabel(day.iso)}
          </h2>
          {day.isToday && (
            <span className="shrink-0 rounded-full bg-[#e04a3d]/10 px-2.5 py-0.5 text-[12px] font-medium text-[#e04a3d]">
              Today
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[13px] text-[var(--cat-ink-3)]">
          {count} scheduled activit{count === 1 ? 'y' : 'ies'}
        </p>
      </div>
      <button
        type="button"
        aria-label="Close day details"
        onClick={onClose}
        className="-mt-1 -mr-1 grid size-7 shrink-0 place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
      >
        <X size={16} />
      </button>
    </div>
  )
}

function Routine({ title }: { title: string }): JSX.Element {
  return (
    <li className="flex items-center gap-2 rounded-xl border border-dashed border-[var(--cat-control-border)] px-3 py-2.5 text-[12.5px] text-[var(--cat-ink-2)]">
      <RefreshCw size={13} aria-hidden className="shrink-0" />
      <span className="min-w-0 truncate">{title}</span>
      <span className="ml-auto shrink-0 text-[11.5px] text-[var(--cat-ink-3)]">Every week</span>
    </li>
  )
}

/** The selected day beside the grid: every activity on it, each opening its flow. */
export function CalendarDayPanel({ day, onOpen, onClose }: CalendarDayPanelProps): JSX.Element {
  return (
    <section
      aria-label={`Activities on ${shortDayLabel(day.iso)}`}
      className="flex flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4"
    >
      <PanelHeader day={day} onClose={onClose} />
      {day.tasks.length + day.routines.length === 0 ? (
        <p className="rounded-xl bg-[var(--cat-canvas)] px-3 py-6 text-center text-[13px] text-[var(--cat-ink-3)]">
          Nothing planned on this day.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {day.tasks.map(task => (
            <li key={task.id}>
              <CalendarActivityCard task={task} onOpen={onOpen} />
            </li>
          ))}
          {day.routines.map(title => (
            <Routine key={title} title={title} />
          ))}
        </ul>
      )}
    </section>
  )
}

'use client'

import { dayLabel, weekDays } from '@/features/catalyst/components/content-studio/calendar-dates'
import type { CalendarDrop } from '@/features/catalyst/components/content-studio/calendar-dnd'
import { CalendarEntry } from '@/features/catalyst/components/content-studio/CalendarEntry'
import { useDayDrop } from '@/features/catalyst/components/content-studio/useDayDrop'
import type { DraftSummary } from '@/lib/api/content-drafts'
import { Plus } from '@/lib/icons'

export interface GridHandlers {
  onOpen: (id: number) => void
  onWrite: (id: number) => void
  onAddOn: (day: string) => void
  onDropOn: (day: string, drop: CalendarDrop) => void
  onZoom: (day: string) => void
  onUnschedule: (id: number) => void
  onDelete: (id: number) => void
  writingId: number | null
}

interface DayProps extends GridHandlers {
  day: string
  today: string
  entries: DraftSummary[]
}

export const DROP_RING = 'bg-[rgba(224,74,61,0.05)] ring-2 ring-inset ring-[#e04a3d]/40'

function DayHeader({ day, today }: { day: string; today: string }): JSX.Element {
  const label = dayLabel(day)
  const isToday = day === today
  return (
    <div className="flex items-center gap-2.5 lg:flex-col lg:items-start lg:gap-0.5">
      <span className="text-[11px] font-medium text-[var(--cat-ink-3)]">{label.weekday}</span>
      <span
        className={`-ml-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[13px] font-semibold tabular-nums ${
          isToday ? 'bg-[#e04a3d] text-white' : 'text-[var(--cat-ink)]'
        }`}
        aria-label={isToday ? `Today, ${label.date}` : label.date}
      >
        {Number(day.slice(8))}
      </span>
    </div>
  )
}

export function PlanButton({
  day,
  onAddOn,
}: {
  day: string
  onAddOn: (d: string) => void
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={() => onAddOn(day)}
      className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-dashed border-[var(--cat-border)] text-[11px] font-medium text-[var(--cat-ink-3)] transition-[opacity,color,border-color] hover:border-[var(--cat-ink-3)] hover:text-[var(--cat-ink)] focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
      aria-label={`Plan a page for ${dayLabel(day).date}`}
    >
      <Plus size={12} />
      Plan
    </button>
  )
}

function DayColumn({ day, today, entries, ...h }: DayProps): JSX.Element {
  const past = day < today
  const drop = useDayDrop(!past, d => h.onDropOn(day, d))
  return (
    <div
      {...drop.props}
      className={`group flex flex-col gap-2 p-2.5 transition-colors lg:min-h-[320px] ${past ? 'bg-[var(--cat-canvas)]/60' : ''} ${drop.over ? DROP_RING : ''}`}
    >
      <DayHeader day={day} today={today} />
      <ul className="flex flex-col gap-2">
        {entries.map(e => (
          <CalendarEntry
            key={e.id}
            e={e}
            busy={h.writingId === e.id}
            onOpen={h.onOpen}
            onWrite={h.onWrite}
            onUnschedule={h.onUnschedule}
            onDelete={h.onDelete}
          />
        ))}
      </ul>
      {!past && <PlanButton day={day} onAddOn={h.onAddOn} />}
    </div>
  )
}

/** The week as seven columns (stacked rows on small screens). */
export function CalendarGrid({
  start,
  today,
  entries,
  ...handlers
}: GridHandlers & { start: string; today: string; entries: DraftSummary[] }): JSX.Element {
  return (
    <div className="grid divide-y divide-[var(--cat-border-soft)] lg:grid-cols-7 lg:divide-x lg:divide-y-0">
      {weekDays(start).map(day => (
        <DayColumn
          key={day}
          day={day}
          today={today}
          entries={entries.filter(e => e.scheduled_for === day)}
          {...handlers}
        />
      ))}
    </div>
  )
}

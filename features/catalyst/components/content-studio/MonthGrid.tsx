'use client'

import {
  addDays,
  longDay,
  sameMonth,
} from '@/features/catalyst/components/content-studio/calendar-dates'
import {
  DROP_RING,
  type GridHandlers,
} from '@/features/catalyst/components/content-studio/CalendarGrid'
import { MonthPill } from '@/features/catalyst/components/content-studio/MonthPill'
import { useDayDrop } from '@/features/catalyst/components/content-studio/useDayDrop'
import type { DraftSummary } from '@/lib/api/content-drafts'
import { Plus } from '@/lib/icons'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SHOWN = 3

interface CellProps extends GridHandlers {
  day: string
  month: string
  today: string
  entries: DraftSummary[]
}

function DayNumber({
  day,
  today,
  inMonth,
}: {
  day: string
  today: string
  inMonth: boolean
}): JSX.Element {
  const isToday = day === today
  const tone = inMonth ? 'text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]/70'
  return (
    <span
      className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[12px] font-semibold tabular-nums ${isToday ? 'bg-[#e04a3d] text-white' : tone}`}
    >
      {Number(day.slice(8))}
    </span>
  )
}

interface CellTopProps {
  day: string
  today: string
  month: string
  past: boolean
  onAddOn: (day: string) => void
}

function CellTop({ day, today, month, past, onAddOn }: CellTopProps): JSX.Element {
  return (
    <div className="flex items-center justify-between">
      <DayNumber day={day} today={today} inMonth={sameMonth(day, month)} />
      {!past && (
        <button
          type="button"
          onClick={() => onAddOn(day)}
          aria-label={`Plan a page for ${longDay(day)}`}
          className="hidden size-6 items-center justify-center rounded-md text-[var(--cat-ink-3)] transition-[opacity,background-color,color] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:opacity-100 md:inline-flex lg:opacity-0 lg:group-hover:opacity-100"
        >
          <Plus size={13} />
        </button>
      )}
    </div>
  )
}

function MonthCell({ day, month, today, entries, ...h }: CellProps): JSX.Element {
  const past = day < today
  const drop = useDayDrop(!past, d => h.onDropOn(day, d))
  const activate = (e: DraftSummary): void =>
    e.status === 'ready' || e.status === 'published' ? h.onOpen(e.id) : h.onZoom(day)
  const extra = entries.length - SHOWN
  return (
    <div
      {...drop.props}
      role="gridcell"
      aria-label={`${longDay(day)}${entries.length ? `, ${entries.length} planned` : ''}`}
      className={`group flex min-h-[72px] flex-col gap-1 border-r border-b border-[var(--cat-border-soft)] p-1.5 transition-colors md:min-h-[118px] [&:nth-child(7n)]:border-r-0 [&:nth-last-child(-n+7)]:border-b-0 ${past ? 'bg-[var(--cat-canvas)]/60' : ''} ${drop.over ? DROP_RING : ''}`}
    >
      <CellTop day={day} today={today} month={month} past={past} onAddOn={h.onAddOn} />
      <ul className="flex flex-col gap-0.5">
        {entries.slice(0, SHOWN).map(e => (
          <MonthPill key={e.id} e={e} onActivate={activate} />
        ))}
      </ul>
      {extra > 0 && (
        <button
          type="button"
          onClick={() => h.onZoom(day)}
          className="self-start rounded px-1.5 text-[11px] font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
        >
          +{extra}
          <span className="hidden md:inline"> more</span>
        </button>
      )}
    </div>
  )
}

function WeekdayRow(): JSX.Element {
  return (
    <div role="row" className="grid grid-cols-7 border-b border-[var(--cat-border-soft)]">
      {WEEKDAYS.map(d => (
        <span
          key={d}
          role="columnheader"
          className="px-2 py-2 text-[11px] font-medium text-[var(--cat-ink-3)]"
        >
          {d}
        </span>
      ))}
    </div>
  )
}

/** Six Monday-first weeks; days outside the month are dimmed. */
export function MonthGrid({
  start,
  month,
  today,
  entries,
  ...handlers
}: GridHandlers & {
  start: string
  month: string
  today: string
  entries: DraftSummary[]
}): JSX.Element {
  // Five rows when the month fits in five weeks, else six.
  const shown = Array.from({ length: 42 }, (_, i) => addDays(start, i))
  const days = sameMonth(shown[35], month) ? shown : shown.slice(0, 35)
  return (
    <div role="grid" aria-label="Month">
      <WeekdayRow />
      <div className="grid grid-cols-7">
        {days.map(day => (
          <MonthCell
            key={day}
            day={day}
            month={month}
            today={today}
            entries={entries.filter(e => e.scheduled_for === day)}
            {...handlers}
          />
        ))}
      </div>
    </div>
  )
}

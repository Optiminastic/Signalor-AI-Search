'use client'

import { monthTitle, weekRange } from '@/features/catalyst/components/content-studio/calendar-dates'
import type { ContentCalendar } from '@/lib/api/content-drafts'
import { ChevronLeft, ChevronRight, Plus } from '@/lib/icons'

export type CalendarMode = 'month' | 'week'

const NAV =
  'inline-flex h-8 items-center justify-center px-2.5 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:outline-2 focus-visible:outline-[#e04a3d]'

interface HeaderProps {
  calendar: ContentCalendar | undefined
  mode: CalendarMode
  anchor: string | null
  onMode: (mode: CalendarMode) => void
  onStep: (direction: -1 | 0 | 1) => void
  onAdd: () => void
}

function Totals({ calendar }: { calendar: ContentCalendar }): JSX.Element {
  return (
    <p className="hidden items-center gap-3 text-[12px] text-[var(--cat-ink-2)] tabular-nums md:flex">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-[#2fbe7e]" aria-hidden />
        {calendar.published} published
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-[#e0a028]" aria-hidden />
        {calendar.queued} queued
      </span>
    </p>
  )
}

function ModeSwitch({
  mode,
  onMode,
}: {
  mode: CalendarMode
  onMode: (m: CalendarMode) => void
}): JSX.Element {
  return (
    <div
      role="radiogroup"
      aria-label="Calendar view"
      className="inline-flex rounded-md bg-[var(--cat-hover)] p-0.5"
    >
      {(['month', 'week'] as const).map(m => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          onClick={() => onMode(m)}
          className={`h-7 rounded-[6px] px-2.5 text-[12px] font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-[#e04a3d] ${mode === m ? 'bg-[var(--cat-card)] text-[var(--cat-ink)] shadow-[0_1px_2px_rgba(16,24,40,0.08)]' : 'text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'}`}
        >
          {m}
        </button>
      ))}
    </div>
  )
}

function StepNav({ unit, onStep }: { unit: string; onStep: HeaderProps['onStep'] }): JSX.Element {
  return (
    <div className="inline-flex divide-x divide-[var(--cat-border)] overflow-hidden rounded-md border border-[var(--cat-border)]">
      <button
        type="button"
        onClick={() => onStep(-1)}
        className={NAV}
        aria-label={`Previous ${unit}`}
      >
        <ChevronLeft size={14} />
      </button>
      <button type="button" onClick={() => onStep(0)} className={NAV}>
        Today
      </button>
      <button type="button" onClick={() => onStep(1)} className={NAV} aria-label={`Next ${unit}`}>
        <ChevronRight size={14} />
      </button>
    </div>
  )
}

function title(
  calendar: ContentCalendar | undefined,
  mode: CalendarMode,
  anchor: string | null,
): string {
  if (!calendar) return mode === 'month' ? 'This month' : 'This week'
  return mode === 'month' ? monthTitle(anchor ?? calendar.today) : weekRange(calendar.start)
}

export function CalendarHeader({
  calendar,
  mode,
  anchor,
  onMode,
  onStep,
  onAdd,
}: HeaderProps): JSX.Element {
  const unit = mode === 'month' ? 'month' : 'week'
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-[var(--cat-border-soft)] px-4 py-3">
      <StepNav unit={unit} onStep={onStep} />
      <h2 className="min-w-[150px] text-[15px] font-semibold text-[var(--cat-ink)] tabular-nums">
        {title(calendar, mode, anchor)}
      </h2>
      <span className="flex-1" />
      {calendar && <Totals calendar={calendar} />}
      <ModeSwitch mode={mode} onMode={onMode} />
      <button
        type="button"
        onClick={onAdd}
        className="shadow-nav-selected inline-flex h-8 items-center gap-1.5 rounded-md bg-linear-to-b from-[#e04a3d] to-[#c53f34] px-3 text-[12px] font-medium text-white transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04a3d]"
      >
        <Plus size={13} />
        Add prompt
      </button>
    </div>
  )
}

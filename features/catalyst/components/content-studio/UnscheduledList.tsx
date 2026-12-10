'use client'

import { dragEntry } from '@/features/catalyst/components/content-studio/calendar-dnd'
import { EntryTools } from '@/features/catalyst/components/content-studio/EntryTools'
import type { DraftSummary } from '@/lib/api/content-drafts'
import { CalendarDays, GripVertical } from '@/lib/icons'

export interface UnscheduledHandlers {
  onSchedule: (id: number) => void
  onDelete: (id: number) => void
}

function UnscheduledCard({ e, h }: { e: DraftSummary; h: UnscheduledHandlers }): JSX.Element {
  return (
    <li
      draggable
      onDragStart={event => dragEntry(event, e.id)}
      className="flex cursor-grab gap-1.5 rounded-md border border-dashed border-[var(--cat-border)] bg-[var(--cat-card)] p-2 transition-[border-color,box-shadow] hover:border-[var(--cat-ink-3)]/50 hover:shadow-[0_2px_6px_rgba(16,24,40,0.08)] active:cursor-grabbing"
    >
      <GripVertical size={13} className="mt-0.5 shrink-0 text-[var(--cat-ink-3)]/60" aria-hidden />
      <p className="line-clamp-3 min-w-0 flex-1 text-[12px] leading-snug font-medium text-[var(--cat-ink)]">
        {e.title || e.topic}
      </p>
      <span className="flex shrink-0 items-start">
        <button
          type="button"
          onClick={() => h.onSchedule(e.id)}
          aria-label={`Put back on the calendar: ${e.title || e.topic}`}
          title="Put on the calendar"
          className="inline-flex size-6 items-center justify-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[#c53f34] focus-visible:outline-2 focus-visible:outline-[#e04a3d]"
        >
          <CalendarDays size={13} />
        </button>
        <EntryTools e={e} onDelete={h.onDelete} />
      </span>
    </li>
  )
}

/** Planned pages taken off the calendar: drag back onto a day, or delete. */
export function UnscheduledList({
  entries,
  h,
}: {
  entries: DraftSummary[]
  h: UnscheduledHandlers
}): JSX.Element | null {
  if (entries.length === 0) return null
  return (
    <section aria-label="Planned, no day yet" className="flex flex-col gap-2">
      <h4 className="text-[11px] font-semibold text-[var(--cat-ink-2)]">
        No day yet{' '}
        <span className="font-normal text-[var(--cat-ink-3)] tabular-nums">{entries.length}</span>
      </h4>
      <ul className="flex flex-col gap-2">
        {entries.map(e => (
          <UnscheduledCard key={e.id} e={e} h={h} />
        ))}
      </ul>
    </section>
  )
}

'use client'

import { AddEntryForm } from '@/features/catalyst/components/content-studio/AddEntryForm'
import {
  LEGEND_ORDER,
  STATUS_DOT,
  STATUS_LABEL,
} from '@/features/catalyst/components/content-studio/calendar-status'
import {
  CalendarGrid,
  type GridHandlers,
} from '@/features/catalyst/components/content-studio/CalendarGrid'
import { CalendarHeader } from '@/features/catalyst/components/content-studio/CalendarHeader'
import { IdeasRail } from '@/features/catalyst/components/content-studio/IdeasRail'
import { MonthGrid } from '@/features/catalyst/components/content-studio/MonthGrid'
import {
  useCalendarPage,
  type CalendarPage,
} from '@/features/catalyst/components/content-studio/useCalendarPage'
import { DataState } from '@/features/catalyst/components/DataState'

function Legend(): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[var(--cat-border-soft)] px-4 py-2.5 text-[11px] text-[var(--cat-ink-3)]">
      {LEGEND_ORDER.map(s => (
        <span key={s} className="inline-flex items-center gap-1.5">
          <span className={`size-1.5 rounded-full ${STATUS_DOT[s]}`} aria-hidden />
          {STATUS_LABEL[s]}
        </span>
      ))}
      <span className="ml-auto">
        Queued pages are written the day before they’re due. Drag a page to move it.
      </span>
    </div>
  )
}

function gridHandlers(s: CalendarPage, onOpen: (id: number) => void): GridHandlers {
  return {
    onOpen,
    onWrite: s.onWrite,
    onAddOn: s.onAddOn,
    onDropOn: s.onDropOn,
    onZoom: s.onZoom,
    onUnschedule: s.onUnschedule,
    onDelete: s.onDelete,
    writingId: s.writingId,
  }
}

/** Prompts that already have a page, so the rail doesn't offer them again. */
function plannedTopics(c: CalendarPage['calendar']): string[] {
  return c ? [...c.entries, ...c.unscheduled].map(e => e.topic) : []
}

function CalendarBody({ s, handlers }: { s: CalendarPage; handlers: GridHandlers }): JSX.Element {
  const c = s.calendar
  return (
    <div className="flex flex-col lg:flex-row">
      <div className="min-w-0 flex-1">
        <DataState isLoading={s.isLoading} isError={s.isError} isEmpty={!c}>
          {c && s.mode === 'month' && (
            <MonthGrid
              start={s.start}
              month={s.anchor}
              today={c.today}
              entries={c.entries}
              {...handlers}
            />
          )}
          {c && s.mode === 'week' && (
            <CalendarGrid start={s.start} today={c.today} entries={c.entries} {...handlers} />
          )}
        </DataState>
      </div>
      <IdeasRail
        unscheduled={c?.unscheduled ?? []}
        planned={plannedTopics(c)}
        onPlan={s.onPlan}
        onUnschedule={s.onUnschedule}
        onSchedule={s.onSchedule}
        onDelete={s.onDelete}
      />
    </div>
  )
}

/** Tab 3: plan pages by prompt on a month or week calendar, with unscheduled ideas alongside. */
export function CalendarView({ onOpenDraft }: { onOpenDraft: (id: number) => void }): JSX.Element {
  const s = useCalendarPage()
  const c = s.calendar
  const handlers = gridHandlers(s, onOpenDraft)
  return (
    <section className="cat-card-edge overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <CalendarHeader
        calendar={c}
        mode={s.mode}
        anchor={s.anchor}
        onMode={s.onMode}
        onStep={s.onStep}
        onAdd={() => s.setAdding(s.adding ? null : { day: s.today, prompt: '' })}
      />
      {s.adding && (
        <AddEntryForm
          key={`${s.adding.day}:${s.adding.prompt}`}
          today={s.today}
          initialDay={s.adding.day}
          initialPrompt={s.adding.prompt}
          gapId={s.adding.gapId}
          onDone={() => s.setAdding(null)}
        />
      )}
      <CalendarBody s={s} handlers={handlers} />
      <Legend />
    </section>
  )
}

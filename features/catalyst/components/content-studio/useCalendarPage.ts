'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import {
  addDays,
  longDay,
  monthGridStart,
  monthStart,
  toIso,
  weekStart,
} from '@/features/catalyst/components/content-studio/calendar-dates'
import type { CalendarDrop } from '@/features/catalyst/components/content-studio/calendar-dnd'
import type { CalendarMode } from '@/features/catalyst/components/content-studio/CalendarHeader'
import { useCalendarActions, useContentCalendar } from '@/hooks/useContentCalendar'
import { draftErrorMessage } from '@/hooks/useContentDrafts'
import type { ContentCalendar } from '@/lib/api/content-drafts'

export interface Adding {
  day: string
  prompt: string
  /** Set when it comes from an idea, so planning it removes the idea. */
  gapId?: number
}

function useDrops(): (day: string, drop: CalendarDrop) => void {
  const { move, add } = useCalendarActions()
  return (day, drop) => {
    if (drop.kind === 'entry') {
      move.mutate(
        { id: drop.id, day },
        { onError: err => toast.error(draftErrorMessage(err, 'Could not move it.')) },
      )
      return
    }
    add.mutate(
      { prompt: drop.prompt, scheduled_for: day, gap_id: drop.gapId },
      {
        onSuccess: () => toast.success('Planned on the calendar'),
        onError: err => toast.error(draftErrorMessage(err, 'Could not plan it.')),
      },
    )
  }
}

function useEntryChanges(): {
  move: (id: number, day: string | null, done: string) => void
  onDelete: (id: number) => void
} {
  const { move, remove } = useCalendarActions()
  return {
    move: (id, day, done) =>
      move.mutate(
        { id, day },
        {
          onSuccess: () => toast.success(done),
          onError: err => toast.error(draftErrorMessage(err, 'Could not move it.')),
        },
      ),
    onDelete: id =>
      remove.mutate(id, {
        onSuccess: () => toast.success('Deleted'),
        onError: err => toast.error(draftErrorMessage(err, 'Could not delete it.')),
      }),
  }
}

function useWriting(): { onWrite: (id: number) => void; writingId: number | null } {
  const { writeNow } = useCalendarActions()
  return {
    onWrite: id =>
      writeNow.mutate(id, {
        onError: err => toast.error(draftErrorMessage(err, 'Could not start writing.')),
      }),
    writingId: writeNow.isPending ? (writeNow.variables ?? null) : null,
  }
}

export interface CalendarPage {
  calendar: ContentCalendar | undefined
  isLoading: boolean
  isError: boolean
  onWrite: (id: number) => void
  writingId: number | null
  mode: CalendarMode
  anchor: string
  today: string
  adding: Adding | null
  start: string
  setAdding: (adding: Adding | null) => void
  onStep: (direction: -1 | 0 | 1) => void
  onMode: (mode: CalendarMode) => void
  onDropOn: (day: string, drop: CalendarDrop) => void
  onZoom: (day: string) => void
  onAddOn: (day: string) => void
  onPlan: (prompt: string, gapId: number) => void
  onUnschedule: (id: number) => void
  onDelete: (id: number) => void
  onSchedule: (id: number) => void
}

/** Month or week, the day it centres on, the add form, and what drops and clicks do. */
export function useCalendarPage(): CalendarPage {
  const [mode, setMode] = useState<CalendarMode>('month')
  const [anchor, setAnchor] = useState(() => toIso(new Date()))
  const [adding, setAdding] = useState<Adding | null>(null)
  const start = mode === 'month' ? monthGridStart(anchor) : weekStart(anchor)
  const query = useContentCalendar(start, mode === 'month' ? 42 : 7)
  const today = query.calendar?.today ?? toIso(new Date())
  const onStep = (direction: -1 | 0 | 1): void => {
    if (direction === 0) return setAnchor(today)
    setAnchor(mode === 'month' ? monthStart(anchor, direction) : addDays(anchor, 7 * direction))
  }
  const firstOpenDay = (day: string): string => (day < today ? today : day)
  const changes = useEntryChanges()
  return {
    ...query,
    ...useWriting(),
    mode,
    anchor,
    today,
    adding,
    start,
    setAdding,
    onStep,
    onMode: setMode,
    onDropOn: useDrops(),
    onZoom: (day: string) => {
      setMode('week')
      setAnchor(day)
    },
    onAddOn: (day: string) => setAdding({ day: firstOpenDay(day), prompt: '' }),
    onPlan: (prompt: string, gapId: number) =>
      setAdding({ day: firstOpenDay(anchor), prompt, gapId }),
    onUnschedule: (id: number) => changes.move(id, null, 'Moved back to ideas'),
    onDelete: changes.onDelete,
    onSchedule: (id: number) => {
      const day = firstOpenDay(anchor)
      changes.move(id, day, `Planned for ${longDay(day)}. Drag it to change the day.`)
    },
  }
}

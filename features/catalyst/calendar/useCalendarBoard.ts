'use client'

import { useMemo, useState } from 'react'

import {
  ALL_CHANNELS,
  calendarWeeks,
  localToday,
  type CalendarDay,
  type CalendarWeek,
} from '@/features/catalyst/calendar/calendar-model'
import {
  canShift,
  filterEvents,
  initialCursor,
  shiftCursor,
  viewRange,
  type CalendarMode,
} from '@/features/catalyst/calendar/calendar-view-model'
import type { CalendarTask, PlanCalendar } from '@/lib/api/agent-mode-calendar'

export interface CalendarBoardState {
  today: string
  /** A day inside the period on screen. */
  cursor: string
  mode: CalendarMode
  setMode: (mode: CalendarMode) => void
  filter: string
  setFilter: (filter: string) => void
  weeks: CalendarWeek[]
  selected: CalendarDay | null
  selectDay: (iso: string) => void
  panelOpen: boolean
  closePanel: () => void
  step: (step: 1 | -1) => void
  canStep: (step: 1 | -1) => boolean
  goToday: () => void
  showTask: (task: CalendarTask) => void
}

interface BoardInput {
  plan: PlanCalendar
  routines: { title: string; weekday: number }[]
}

/** The day to show first: today when it is on screen, else the first day with work, else the first planned day. */
function firstDay(weeks: CalendarWeek[]): CalendarDay | null {
  const days = weeks.flat().filter(d => d.inView && d.inPlan)
  return days.find(d => d.isToday) ?? days.find(d => d.tasks.length > 0) ?? days[0] ?? null
}

function useCalendarWeeks(
  { plan, routines }: BoardInput,
  view: { mode: CalendarMode; cursor: string; filter: string },
): { today: string; weeks: CalendarWeek[] } {
  const today = localToday()
  const weeks = useMemo(() => {
    const range = viewRange(view.mode === 'week' ? 'week' : 'month', view.cursor)
    const tasks = filterEvents(plan.tasks, view.filter)
    return calendarWeeks({ ...plan, ...range, tasks, today, routines })
  }, [plan, routines, view.mode, view.cursor, view.filter, today])
  return { today, weeks }
}

/** Everything the Calendar board remembers: the view, the period on screen, the filter and the open day. */
export function useCalendarBoard(input: BoardInput): CalendarBoardState {
  const { plan } = input
  const [mode, setMode] = useState<CalendarMode>('month')
  const [cursor, setCursor] = useState(() => initialCursor(plan, localToday()))
  const [filter, setFilter] = useState(ALL_CHANNELS)
  const [picked, setPicked] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const { today, weeks } = useCalendarWeeks(input, { mode, cursor, filter })
  const onScreen = weeks.flat().find(d => d.iso === picked && d.inView)
  const selected = onScreen ?? firstDay(weeks)
  const goTo = (iso: string): void => {
    setCursor(iso)
    setPicked(iso)
    setPanelOpen(true)
  }
  return {
    ...{ today, cursor, mode, filter, setFilter, weeks, panelOpen, selected },
    // A new view opens on the day already in focus, not on the start of the old period.
    setMode: next => {
      if (selected) setCursor(selected.iso)
      setMode(next)
    },
    selectDay: iso => goTo(iso),
    closePanel: () => setPanelOpen(false),
    step: s => setCursor(c => shiftCursor(mode, c, s)),
    canStep: s => canShift({ mode, cursor, step: s, plan }),
    goToday: () => goTo(initialCursor(plan, today)),
    showTask: task => {
      setFilter(ALL_CHANNELS)
      goTo(task.scheduledFor)
    },
  }
}

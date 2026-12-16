import {
  ALL_CHANNELS,
  DAY_MS,
  filterByType,
  mondayOf,
  toIso,
  toUtc,
  typeOptions,
} from '@/features/catalyst/calendar/calendar-model'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

/**
 * What the Calendar page shows on screen: which range (a month or a week), how it
 * is titled, how the user moves through the plan, and the event filters. Pure, so
 * it is unit tested; dates are UTC calendar days like the rest of the model.
 */

export type CalendarMode = 'month' | 'week' | 'list'

const WEEK_DAYS = 7

export interface DateRange {
  from: string
  to: string
}

function monthStart(iso: string): number {
  const [year, month] = iso.split('-').map(Number)
  return Date.UTC(year, month - 1, 1)
}

function monthEnd(iso: string): number {
  const [year, month] = iso.split('-').map(Number)
  return Date.UTC(year, month, 0)
}

/** The range a view shows around `cursor`: its calendar month, or its Monday-to-Sunday week. */
export function viewRange(mode: CalendarMode, cursor: string): DateRange {
  if (mode === 'week') {
    const monday = mondayOf(toUtc(cursor))
    return { from: toIso(monday), to: toIso(monday + (WEEK_DAYS - 1) * DAY_MS) }
  }
  return { from: toIso(monthStart(cursor)), to: toIso(monthEnd(cursor)) }
}

/** The cursor one month or one week earlier (-1) or later (1). */
export function shiftCursor(mode: CalendarMode, cursor: string, step: 1 | -1): string {
  if (mode === 'week') return toIso(toUtc(cursor) + step * WEEK_DAYS * DAY_MS)
  const [year, month] = cursor.split('-').map(Number)
  return toIso(Date.UTC(year, month - 1 + step, 1))
}

/** Whether moving one step still lands on a range that shares days with the plan. */
export interface ShiftInput {
  mode: CalendarMode
  cursor: string
  step: 1 | -1
  plan: { startsOn: string; endsOn: string }
}

export function canShift({ mode, cursor, step, plan }: ShiftInput): boolean {
  const next = viewRange(mode, shiftCursor(mode, cursor, step))
  return next.to >= plan.startsOn && next.from <= plan.endsOn
}

/** Where the calendar opens: today while the plan runs, else the plan's first day. */
export function initialCursor(plan: { startsOn: string; endsOn: string }, today: string): string {
  return today >= plan.startsOn && today <= plan.endsOn ? today : plan.startsOn
}

function format(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(toUtc(iso)).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })
}

/** "December 2026" for a month or list, "8 - 14 December 2026" for a week. */
export function viewTitle(mode: CalendarMode, cursor: string): string {
  if (mode !== 'week') return format(cursor, { month: 'long', year: 'numeric' })
  const { from, to } = viewRange(mode, cursor)
  const sameMonth = from.slice(0, 7) === to.slice(0, 7)
  const start = format(from, sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short' })
  return `${start} - ${format(to, { day: 'numeric', month: sameMonth ? 'long' : 'short', year: 'numeric' })}`
}

/** "Dec" and "14" for the date badge. */
export function dateBadge(iso: string): { month: string; day: number } {
  return { month: format(iso, { month: 'short' }), day: new Date(toUtc(iso)).getUTCDate() }
}

/** "Tue, 14 December" for the day panel. */
export function shortDayLabel(iso: string): string {
  const weekday = format(iso, { weekday: 'short' })
  return `${weekday}, ${format(iso, { day: 'numeric', month: 'long' })}`
}

/** The site a task points at ("asana.com"), from its URL or its target name. */
export function taskSite(task: Pick<CalendarTask, 'targetUrl' | 'target'>): string {
  if (task.targetUrl) {
    try {
      return new URL(task.targetUrl).hostname.replace(/^www\./, '')
    } catch {
      return task.target
    }
  }
  return task.target
}

export interface EventFilterOption {
  value: string
  label: string
  count: number
}

/** "All Events" then one filter per task type in the plan, each with its count. */
export function eventFilters(tasks: CalendarTask[]): EventFilterOption[] {
  return typeOptions(tasks).map(o => (o.value === ALL_CHANNELS ? { ...o, label: 'All Events' } : o))
}

/** The tasks a filter keeps. Skipped tasks stay on the calendar, struck through. */
export function filterEvents(tasks: CalendarTask[], filter: string): CalendarTask[] {
  return filterByType(tasks, filter)
}

import { describe, expect, it } from 'vitest'

import { ALL_CHANNELS, calendarWeeks } from '@/features/catalyst/calendar/calendar-model'
import {
  canShift,
  dateBadge,
  eventFilters,
  filterEvents,
  initialCursor,
  shiftCursor,
  shortDayLabel,
  taskSite,
  viewRange,
  viewTitle,
} from '@/features/catalyst/calendar/calendar-view-model'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

function task(id: number, channel: string, status = 'planned'): CalendarTask {
  return {
    id,
    title: `Task ${id}`,
    status,
    channel,
    tactic: '',
    target: '',
    targetUrl: '',
    rationale: '',
    scheduledFor: '2026-12-14',
    week: 1,
    working: false,
  }
}

// Monday 7 Dec 2026 to Sunday 3 Jan 2027: crosses a month and a year.
const PLAN = { startsOn: '2026-12-07', endsOn: '2027-01-03' }

describe('view ranges', () => {
  it('shows the calendar month, or the Monday-to-Sunday week', () => {
    expect(viewRange('month', '2026-12-14')).toEqual({ from: '2026-12-01', to: '2026-12-31' })
    expect(viewRange('week', '2026-12-17')).toEqual({ from: '2026-12-14', to: '2026-12-20' })
  })

  it('steps by month or week, only while the period still overlaps the plan', () => {
    expect(shiftCursor('month', '2026-12-14', 1)).toBe('2027-01-01')
    expect(shiftCursor('week', '2026-12-14', -1)).toBe('2026-12-07')
    const at = { cursor: '2026-12-14', plan: PLAN }
    expect(canShift({ ...at, mode: 'month', step: 1 })).toBe(true)
    expect(canShift({ ...at, mode: 'month', step: -1 })).toBe(false)
    expect(canShift({ ...at, mode: 'week', step: -1 })).toBe(true)
    expect(canShift({ ...at, cursor: '2026-12-07', mode: 'week', step: -1 })).toBe(false)
  })

  it('opens on today while the plan runs, else on its first day', () => {
    expect(initialCursor(PLAN, '2026-12-14')).toBe('2026-12-14')
    expect(initialCursor(PLAN, '2027-02-01')).toBe('2026-12-07')
  })

  it('pads the month to whole weeks and marks padding as off screen', () => {
    const weeks = calendarWeeks({
      ...PLAN,
      ...viewRange('month', '2026-12-14'),
      tasks: [],
      today: '2026-12-14',
    })
    expect(weeks).toHaveLength(5)
    expect(weeks[0][0]).toMatchObject({ iso: '2026-11-30', inView: false, inPlan: false })
    expect(weeks[4][4]).toMatchObject({ iso: '2027-01-01', inView: false, inPlan: true })
  })
})

describe('labels', () => {
  it('titles a month, a week and a week across months', () => {
    expect(viewTitle('month', '2026-12-14')).toBe('December 2026')
    expect(viewTitle('week', '2026-12-14')).toBe('14 - 20 December 2026')
    expect(viewTitle('week', '2026-12-30')).toBe('28 Dec - 3 Jan 2027')
  })

  it('formats the date badge and day panel title', () => {
    expect(dateBadge('2026-12-14')).toEqual({ month: 'Dec', day: 14 })
    expect(shortDayLabel('2026-12-14')).toBe('Mon, 14 December')
  })

  it('names the site a task points at', () => {
    expect(taskSite({ targetUrl: 'https://www.asana.com/apps', target: 'Asana' })).toBe('asana.com')
    expect(taskSite({ targetUrl: 'not a url', target: 'Asana' })).toBe('Asana')
    expect(taskSite({ targetUrl: '', target: 'Asana' })).toBe('Asana')
  })
})

describe('event filters', () => {
  const tasks = [
    task(1, 'owned_content'),
    task(2, 'outreach_email'),
    task(3, 'guest_outreach'),
    task(4, 'owned_content', 'skipped'),
  ]

  it('offers All Events plus each type in the plan, with counts', () => {
    expect(eventFilters(tasks)).toEqual([
      { value: ALL_CHANNELS, label: 'All Events', count: 4 },
      { value: 'content', label: 'Content', count: 2 },
      { value: 'outreach', label: 'Outreach', count: 2 },
    ])
  })

  it('keeps skipped work on the calendar and filters by type', () => {
    expect(filterEvents(tasks, ALL_CHANNELS).map(t => t.id)).toEqual([1, 2, 3, 4])
    expect(filterEvents(tasks, 'content').map(t => t.id)).toEqual([1, 4])
  })
})

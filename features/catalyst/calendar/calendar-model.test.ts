import { describe, expect, it } from 'vitest'

import {
  ALL_CHANNELS,
  calendarWeeks,
  filterByType,
  localToday,
  planRangeLabel,
  skipChoice,
  statusMeta,
  typeLine,
  typeOptions,
} from '@/features/catalyst/calendar/calendar-model'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

function task(id: number, scheduledFor: string, channel = 'owned_content'): CalendarTask {
  return {
    id,
    title: `Task ${id}`,
    status: 'planned',
    channel,
    tactic: 'answer_content',
    target: '',
    targetUrl: '',
    rationale: '',
    scheduledFor,
    week: 1,
    working: false,
  }
}

// A real plan: Monday 7 Dec 2026 to Sunday 3 Jan 2027 (crosses a month and a year).
const PLAN = { startsOn: '2026-12-07', endsOn: '2027-01-03' }

describe('calendarWeeks', () => {
  it('lays a four-week plan out as four Monday-first weeks', () => {
    const weeks = calendarWeeks({ ...PLAN, tasks: [], today: '2026-12-12' })
    expect(weeks).toHaveLength(4)
    expect(weeks.every(w => w.length === 7)).toBe(true)
    expect(weeks[0][0].iso).toBe('2026-12-07')
    expect(weeks[3][6].iso).toBe('2027-01-03')
  })

  it('pads a plan that starts mid-week and marks the padding as outside the plan', () => {
    const weeks = calendarWeeks({
      startsOn: '2026-12-09',
      endsOn: '2026-12-13',
      tasks: [],
      today: '2026-12-01',
    })
    expect(weeks[0][0]).toMatchObject({ iso: '2026-12-07', inPlan: false })
    expect(weeks[0][2]).toMatchObject({ iso: '2026-12-09', inPlan: true })
  })

  it('puts each task on its own day and flags today and past days', () => {
    const tasks = [task(1, '2026-12-08'), task(2, '2026-12-08'), task(3, '2026-12-15')]
    const days = calendarWeeks({ ...PLAN, tasks, today: '2026-12-09' }).flat()
    const byIso = new Map(days.map(d => [d.iso, d]))
    expect(byIso.get('2026-12-08')?.tasks.map(t => t.id)).toEqual([1, 2])
    expect(byIso.get('2026-12-15')?.tasks.map(t => t.id)).toEqual([3])
    expect(byIso.get('2026-12-09')?.isToday).toBe(true)
    expect(byIso.get('2026-12-08')?.isPast).toBe(true)
    expect(byIso.get('2026-12-10')?.isPast).toBe(false)
  })
})

describe('task types', () => {
  const tasks = [
    task(1, '2026-12-08', 'owned_content'),
    task(2, '2026-12-09', 'outreach_email'),
    task(3, '2026-12-10', 'guest_outreach'),
    task(4, '2026-12-11', 'owner_todo'),
    task(5, '2026-12-11', 'owned_social'),
    task(6, '2026-12-11', 'something_new'),
  ]

  it('offers All plus each type in the plan, in a fixed order, with counts', () => {
    expect(typeOptions(tasks)).toEqual([
      { value: ALL_CHANNELS, label: 'All', count: 6 },
      { value: 'content', label: 'Content', count: 1 },
      { value: 'outreach', label: 'Outreach', count: 2 },
      { value: 'social', label: 'Social media', count: 1 },
      { value: 'fixes', label: 'Website fixes', count: 1 },
      { value: 'other', label: 'Other', count: 1 },
    ])
  })

  it('keeps only the chosen type and names each task by type then channel', () => {
    expect(filterByType(tasks, 'outreach').map(t => t.id)).toEqual([2, 3])
    expect(filterByType(tasks, ALL_CHANNELS)).toHaveLength(6)
    expect(typeLine('guest_outreach')).toBe('Outreach · Guest post')
    expect(typeLine('owner_todo')).toBe('Website fixes · Website fix')
    expect(typeLine('outreach_email')).toBe('Outreach')
  })
})

describe('recurring routines', () => {
  it('show on their weekday from today on, inside the plan only', () => {
    const weeks = calendarWeeks({
      ...PLAN,
      tasks: [],
      today: '2026-12-16',
      routines: [{ title: 'Weekly content review', weekday: 0 }],
    })
    const mondays = weeks.map(w => w[0])
    expect(mondays.map(d => d.routines.length)).toEqual([0, 0, 1, 1]) // 7 and 14 Dec are past
    expect(weeks[2][1].routines).toEqual([])
  })
})

describe('labels and actions', () => {
  it('lets only not-yet-started tasks be skipped or restored', () => {
    expect(skipChoice('planned')).toBe('skipped')
    expect(skipChoice('skipped')).toBe('planned')
    expect(skipChoice('awaiting_approval')).toBeNull()
    expect(skipChoice('done')).toBeNull()
  })

  it('names every status and passes unknown ones through', () => {
    expect(statusMeta('awaiting_approval')).toEqual({
      label: 'Needs your approval',
      tone: 'waiting',
    })
    expect(statusMeta('brand_new')).toEqual({ label: 'brand_new', tone: 'neutral' })
  })

  it('formats the plan range and today without a timezone shift', () => {
    expect(planRangeLabel(PLAN.startsOn, PLAN.endsOn)).toBe('7 Dec - 3 Jan')
    expect(localToday(new Date(2026, 11, 12, 23, 30))).toBe('2026-12-12')
  })
})

import { describe, expect, it } from 'vitest'

import {
  axisTicks,
  donutArcs,
  niceMax,
  share,
  smoothPath,
  total,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import {
  activityByDay,
  coveredDays,
  statusSplit,
  typeSplit,
} from '@/features/catalyst/components/agent-page/overview/overview-model'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

const task = (channel: string, status: string): CalendarTask =>
  ({ channel, status }) as unknown as CalendarTask
const entry = (createdAt: string): ActivityEntry => ({ createdAt }) as unknown as ActivityEntry

const TASKS = [
  task('owned_content', 'done'),
  task('satellite_content', 'ready'),
  task('outreach_email', 'awaiting_approval'),
  task('owner_todo', 'planned'),
  task('something_new', 'skipped'),
]

describe('typeSplit', () => {
  it('groups tasks by kind of work, in the Calendar order, without empty kinds', () => {
    const slices = typeSplit(TASKS)
    expect(slices.map(s => [s.key, s.count])).toEqual([
      ['content', 2],
      ['outreach', 1],
      ['fixes', 1],
      ['other', 1],
    ])
    expect(new Set(slices.map(s => s.color)).size).toBe(slices.length)
  })

  it('is empty for an empty plan', () => {
    expect(typeSplit([])).toEqual([])
  })
})

describe('statusSplit', () => {
  it('counts where each task stands and always lists every state', () => {
    const slices = statusSplit(TASKS)
    expect(Object.fromEntries(slices.map(s => [s.key, s.count]))).toEqual({
      success: 1,
      progress: 1,
      waiting: 1,
      neutral: 1,
      danger: 0,
      closed: 1,
    })
    expect(total(slices)).toBe(TASKS.length)
    expect(statusSplit([]).every(s => s.count === 0)).toBe(true)
  })

  it('reads a share as a whole percent, and 0 of nothing', () => {
    const slices = statusSplit(TASKS)
    expect(share(slices[0], slices)).toBe(20)
    const none = statusSplit([])
    expect(share(none[0], none)).toBe(0)
  })
})

describe('activityByDay', () => {
  it('counts each day, oldest first, and keeps quiet days at zero', () => {
    const entries = [
      entry('2026-12-25T09:00:00Z'),
      entry('2026-12-25T18:30:00Z'),
      entry('2026-12-23T07:00:00Z'),
      entry('2026-11-01T07:00:00Z'),
    ]
    expect(activityByDay(entries, '2026-12-25', 4)).toEqual([
      { day: '2026-12-22', count: 0 },
      { day: '2026-12-23', count: 1 },
      { day: '2026-12-24', count: 0 },
      { day: '2026-12-25', count: 2 },
    ])
  })
})

describe('coveredDays', () => {
  const entries = [entry('2026-12-25T09:00:00Z'), entry('2026-12-22T07:00:00Z')]
  const base = { entries, today: '2026-12-25', most: 14 }

  it('shows the whole window when all the activity is loaded', () => {
    expect(coveredDays({ ...base, hasMore: false })).toBe(14)
    expect(coveredDays({ ...base, entries: [], hasMore: true })).toBe(14)
  })

  it('leaves off the oldest loaded day and earlier when more is not loaded', () => {
    expect(coveredDays({ ...base, hasMore: true })).toBe(3)
    expect(coveredDays({ ...base, entries: [entries[0]], hasMore: true })).toBe(1)
  })
})

describe('donutArcs', () => {
  it('lays the slices end to end around the ring and skips empty ones', () => {
    const arcs = donutArcs(statusSplit(TASKS), 100)
    expect(arcs.map(a => a.key)).toEqual(['success', 'progress', 'waiting', 'neutral', 'closed'])
    expect(arcs.map(a => a.start)).toEqual([0, 20, 40, 60, 80])
    expect(arcs.reduce((sum, a) => sum + a.length, 0)).toBeCloseTo(100)
    expect(donutArcs(statusSplit([]), 100)).toEqual([])
  })
})

describe('chart geometry', () => {
  it('ends an axis on a round number', () => {
    expect([0, 1, 3, 7, 11, 63, 200].map(niceMax)).toEqual([1, 1, 5, 10, 20, 100, 200])
    expect(axisTicks(20, 4)).toEqual([20, 15, 10, 5, 0])
  })

  it('draws a smooth line that passes through every point', () => {
    expect(smoothPath([])).toBe('')
    expect(smoothPath([{ x: 0, y: 10 }])).toBe('M 0 10')
    expect(
      smoothPath([
        { x: 0, y: 10 },
        { x: 100, y: 0 },
      ]),
    ).toBe('M 0 10 C 50 10, 50 0, 100 0')
  })
})

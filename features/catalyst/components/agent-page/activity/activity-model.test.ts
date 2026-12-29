import { describe, expect, it } from 'vitest'

import {
  busiestDay,
  categorySplit,
  CHART_DAYS,
  dailyCounts,
  dayName,
  oldestDay,
  outcomeSplit,
  topSlice,
} from '@/features/catalyst/components/agent-page/activity/activity-model'
import { total } from '@/features/catalyst/components/agent-page/charts/chart-model'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'

const entry = (over: Partial<ActivityEntry>): ActivityEntry =>
  ({
    category: 'articles',
    outcome: 'succeeded',
    createdAt: '2026-12-25T09:00:00Z',
    ...over,
  }) as ActivityEntry

const ENTRIES = [
  entry({ createdAt: '2026-12-25T09:00:00Z' }),
  entry({ category: 'outreach', outcome: 'failed', createdAt: '2026-12-25T08:00:00Z' }),
  entry({ category: 'outreach', outcome: 'blocked', createdAt: '2026-12-24T08:00:00Z' }),
  entry({ category: 'outreach', outcome: 'dry_run', createdAt: '2026-12-22T08:00:00Z' }),
  entry({ category: 'something_new', outcome: 'odd', createdAt: '2026-12-20T08:00:00Z' }),
]

describe('categorySplit', () => {
  it('counts by kind of work in the filter order, unknown kinds as Other, none empty', () => {
    const slices = categorySplit(ENTRIES)
    expect(slices.map(s => [s.key, s.count])).toEqual([
      ['articles', 1],
      ['outreach', 3],
      ['other', 1],
    ])
    expect(total(slices)).toBe(ENTRIES.length)
    expect(categorySplit([])).toEqual([])
  })
})

describe('outcomeSplit', () => {
  it('always lists the four known endings, and Other only when there is one', () => {
    const slices = outcomeSplit(ENTRIES)
    expect(slices.map(s => [s.key, s.count])).toEqual([
      ['succeeded', 1],
      ['failed', 1],
      ['blocked', 1],
      ['dry_run', 1],
      ['other', 1],
    ])
    expect(outcomeSplit([entry({})]).map(s => s.key)).toEqual([
      'succeeded',
      'failed',
      'blocked',
      'dry_run',
    ])
  })
})

describe('topSlice and busiestDay', () => {
  it('picks the biggest, and nothing when all are empty', () => {
    expect(topSlice(categorySplit(ENTRIES))?.key).toBe('outreach')
    expect(topSlice(outcomeSplit([]))).toBeNull()
    const days = dailyCounts({ entries: ENTRIES, hasMore: false, today: '2026-12-25' })
    expect(busiestDay(days)).toEqual({ day: '2026-12-25', count: 2 })
    expect(busiestDay([{ day: '2026-12-25', count: 0 }])).toBeNull()
    expect(busiestDay([])).toBeNull()
  })
})

describe('oldestDay and dayName', () => {
  it('reads the day of the oldest loaded entry', () => {
    expect(oldestDay(ENTRIES)).toBe('2026-12-20')
    expect(oldestDay([])).toBeNull()
    expect(dayName('2026-12-20')).toBe('20 Dec')
  })
})

describe('dailyCounts', () => {
  const base = { entries: ENTRIES, today: '2026-12-25' }

  it('covers the whole window when all the activity is loaded', () => {
    const days = dailyCounts({ ...base, hasMore: false })
    expect(days).toHaveLength(CHART_DAYS)
    expect(days.at(-1)).toEqual({ day: '2026-12-25', count: 2 })
    expect(days.reduce((sum, day) => sum + day.count, 0)).toBe(ENTRIES.length)
  })

  it('leaves off the oldest loaded day and earlier when older activity is not loaded', () => {
    const days = dailyCounts({ ...base, hasMore: true })
    expect(days.map(d => d.day)).toEqual([
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
    ])
  })

  it('draws no chart when the loaded activity covers too few days', () => {
    const recent = ENTRIES.slice(0, 3)
    expect(dailyCounts({ ...base, entries: recent, hasMore: true })).toEqual([])
  })
})

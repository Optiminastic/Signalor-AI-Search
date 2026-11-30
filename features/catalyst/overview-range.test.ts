import { describe, expect, it } from 'vitest'

import {
  barsFor,
  bucketEnds,
  isWithinDays,
  latestAt,
  smoothAt,
  withinDays,
} from '@/features/catalyst/overview-range'

const NOW = new Date('2026-11-26T12:00:00Z')
const daysAgo = (n: number): string => new Date(NOW.getTime() - n * 86_400_000).toISOString()

describe('overview range', () => {
  it('gives 7 bars for 7 days, 10 for 14 days and 20 for a month', () => {
    expect([barsFor(7), barsFor(14), barsFor(30)]).toEqual([7, 10, 20])
    expect(bucketEnds(7, barsFor(7), NOW)).toHaveLength(7)
    expect(bucketEnds(14, barsFor(14), NOW)).toHaveLength(10)
    expect(bucketEnds(30, barsFor(30), NOW)).toHaveLength(20)
  })

  it('spaces the bars evenly, the last one now', () => {
    const ends = bucketEnds(7, 7, NOW)
    expect(ends.at(-1)).toBe(NOW.toISOString())
    expect(ends[0]).toBe(daysAgo(6))
  })

  it('keeps dates inside the window, including its edge', () => {
    expect(isWithinDays(daysAgo(7), 7, NOW)).toBe(true)
    expect(isWithinDays(daysAgo(8), 7, NOW)).toBe(false)
    expect(isWithinDays('not a date', 30, NOW)).toBe(false)
    const runs = [0, 6, 13].map(n => ({ slug: `r${n}`, created_at: daysAgo(n) }))
    expect(withinDays(runs, 7, NOW).map(r => r.slug)).toEqual(['r0', 'r6'])
  })
})

describe('latestAt (real analyses)', () => {
  const dates = [daysAgo(10), daysAgo(3)]
  const values = [12, 20]

  it('carries the latest analysis forward to each bar, empty before the first', () => {
    const ends = [daysAgo(12), daysAgo(10), daysAgo(5), daysAgo(3), daysAgo(0)]
    expect(latestAt(dates, values, ends)).toEqual([null, 12, 12, 20, 20])
  })
})

describe('smoothAt (sample data)', () => {
  it('draws a straight line between points and clamps at the ends', () => {
    const dates = [daysAgo(10), daysAgo(0)]
    expect(smoothAt(dates, [10, 20], [daysAgo(12), daysAgo(5), daysAgo(0)])).toEqual([10, 15, 20])
  })
})

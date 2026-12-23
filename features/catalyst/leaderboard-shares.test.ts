import { describe, expect, it } from 'vitest'

import { sharesOfHundred } from '@/features/catalyst/leaderboard-shares'

const total = (values: number[]): number =>
  Math.round(values.reduce((sum, v) => sum + v, 0) * 10) / 10

describe('sharesOfHundred', () => {
  it('splits 100 in proportion to the values', () => {
    expect(sharesOfHundred([30, 60, 10])).toEqual([30, 60, 10])
  })

  it('always totals exactly 100, however the rounding falls', () => {
    const cases = [
      [8, 8, 2, 0, 0],
      [24.3, 21.2, 11.4, 3],
      [1, 1, 1],
      [41.7, 33.3, 29.2],
      [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    ]
    for (const values of cases) {
      expect(total(sharesOfHundred(values))).toBe(100)
    }
  })

  it('rounds to one decimal', () => {
    expect(sharesOfHundred([24.3, 21.2, 11.4, 3])).toEqual([40.6, 35.4, 19, 5])
  })

  it('gives zero to a brand nobody mentioned', () => {
    expect(sharesOfHundred([8, 8, 2, 0, 0])).toEqual([44.5, 44.4, 11.1, 0, 0])
  })

  it('gives the whole 100 to a lone brand', () => {
    expect(sharesOfHundred([37])).toEqual([100])
  })

  it('is all zeros when nobody is mentioned, never a made-up split', () => {
    expect(sharesOfHundred([0, 0, 0])).toEqual([0, 0, 0])
    expect(sharesOfHundred([])).toEqual([])
  })

  it('breaks a rounding tie in favour of the higher-ranked brand', () => {
    const [first, second] = sharesOfHundred([5, 5, 5, 5, 5, 5, 5])
    expect(first).toBeGreaterThanOrEqual(second ?? 0)
  })
})

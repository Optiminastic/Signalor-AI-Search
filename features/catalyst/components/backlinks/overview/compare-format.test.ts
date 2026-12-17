import { describe, expect, it } from 'vitest'

import type { CompareRow } from '@/lib/api/backlinkExplorer'

import { allMonths, followSplit, leftPad, niceTicks } from './compare-format'

function row(over: Partial<CompareRow['summary']>, months: string[] = []): CompareRow {
  return {
    domain: 'a.com',
    name: 'A',
    is_brand: true,
    source: 'brand',
    summary: {
      referring_domains: 0,
      backlinks: 100,
      authority: 0,
      referring_ips: 0,
      link_types: { anchor: 90, image: 10 },
      link_attributes: { nofollow: 30, sponsored: 5, ugc: 0 },
      ...over,
    },
    history: months.map(month => ({ month, referring_domains: 1, authority: 1 })),
    bands: {},
    updated_at: '',
  }
}

describe('compare format', () => {
  it('splits follow and the rest, never above the total', () => {
    expect(followSplit(row({}))).toEqual({ follow: 65, other: 35 })
    expect(followSplit(row({ backlinks: 10 }))).toEqual({ follow: 0, other: 10 })
  })

  it('merges months across domains in order', () => {
    expect(allMonths([row({}, ['2026-02', '2026-01']), row({}, ['2026-03'])])).toEqual([
      '2026-01',
      '2026-02',
      '2026-03',
    ])
  })

  it('makes round axis ticks', () => {
    expect(niceTicks(298)).toEqual([0, 100, 200, 300, 400])
    expect(niceTicks(0)).toEqual([0])
  })
})

describe('leftPad', () => {
  it('keeps the usual space when the labels are short', () => {
    expect(leftPad([0, 25, 50, 75, 100])).toBe(40)
  })

  it('makes room for six-digit labels such as 100,000', () => {
    const pad = leftPad([0, 25_000, 50_000, 75_000, 100_000])
    // "100,000" is seven characters at 10px; it must fit left of the axis with a gap.
    expect(pad).toBeGreaterThanOrEqual(7 * 6 + 6)
  })

  it('grows with the widest label, not the first or the last', () => {
    expect(leftPad([0, 1_000_000, 2])).toBeGreaterThan(leftPad([0, 100_000]))
  })
})

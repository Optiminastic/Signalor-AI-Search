import { describe, expect, it } from 'vitest'

import type { CompareRow } from '@/lib/api/backlinkExplorer'

import { allMonths, followSplit, niceTicks, typeSplit } from './compare-format'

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

  it('reads text and image links', () => {
    expect(typeSplit(row({}))).toEqual({ text: 90, image: 10 })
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

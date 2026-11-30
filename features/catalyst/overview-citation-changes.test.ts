import { describe, expect, it } from 'vitest'

import {
  citationChanges,
  rowsForTab,
  tabCounts,
} from '@/features/catalyst/overview-citation-changes'
import type { CitationStats } from '@/hooks/useCitations'

function stats(total: number, domains: [string, number][]): CitationStats {
  return {
    total,
    brand: 0,
    competitor: 0,
    other: total,
    brandPct: 0,
    domains: domains.map(([domain, count]) => ({
      domain,
      total: count,
      isBrand: domain === 'you.com',
      isCompetitor: false,
      url: '',
    })),
  }
}

const NOW = stats(100, [
  ['reddit.com', 30],
  ['g2.com', 20],
  ['you.com', 10],
  ['new.com', 8],
  ['flat.com', 5],
])
const BEFORE = stats(200, [
  ['reddit.com', 40],
  ['g2.com', 60],
  ['you.com', 10],
  ['flat.com', 9],
])

describe('citationChanges', () => {
  const rows = citationChanges(NOW, BEFORE)

  it('compares each source share now with the analysis before', () => {
    expect(rows.find(r => r.domain === 'reddit.com')).toMatchObject({
      share: 30,
      previousShare: 20,
      change: 10,
      status: 'increased',
    })
    expect(rows.find(r => r.domain === 'g2.com')?.status).toBe('decreased')
  })

  it('marks sources cited for the first time as new, and tiny moves as stable', () => {
    expect(rows.find(r => r.domain === 'new.com')).toMatchObject({
      previousShare: null,
      change: null,
      status: 'new',
    })
    expect(rows.find(r => r.domain === 'flat.com')).toMatchObject({
      change: 0.5,
      status: 'increased',
    })
    expect(rows.find(r => r.domain === 'you.com')).toMatchObject({ change: 5, status: 'increased' })
  })

  it('treats everything as stable when there is no earlier analysis', () => {
    expect(
      citationChanges(NOW, undefined).every(r => r.status === 'stable' && r.change === null),
    ).toBe(true)
  })
})

describe('tabs', () => {
  const rows = citationChanges(NOW, BEFORE)

  it('counts each tab', () => {
    expect(tabCounts(rows)).toEqual({ top: 5, new: 1, increased: 3, decreased: 1, stable: 0 })
  })

  it('orders top by share and increases by the biggest gain', () => {
    expect(rowsForTab(rows, 'top').map(r => r.domain)[0]).toBe('reddit.com')
    expect(rowsForTab(rows, 'increased').map(r => r.domain)).toEqual([
      'reddit.com',
      'you.com',
      'flat.com',
    ])
    expect(rowsForTab(rows, 'decreased').map(r => r.domain)).toEqual(['g2.com'])
  })
})

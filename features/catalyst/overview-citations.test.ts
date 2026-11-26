import { describe, expect, it } from 'vitest'

import { citationSplit, topSources } from '@/features/catalyst/overview-citations'
import type { CitationDomain, CitationStats } from '@/hooks/useCitations'

interface DomainFixture {
  isBrand?: boolean
  isCompetitor?: boolean
}

const domain = (
  name: string,
  total: number,
  { isBrand = false, isCompetitor = false }: DomainFixture = {},
): CitationDomain => ({ domain: name, total, isBrand, isCompetitor, url: '' })

const STATS: CitationStats = {
  total: 200,
  brand: 10,
  competitor: 30,
  other: 160,
  brandPct: 5,
  domains: [
    domain('g2.com', 40),
    domain('reddit.com', 60),
    domain('rival.com', 30, { isCompetitor: true }),
    domain('you.com', 10, { isBrand: true }),
  ],
}

describe('topSources', () => {
  it('ranks sites by citations as a share of all citations', () => {
    expect(topSources(STATS).map(r => [r.domain, r.share])).toEqual([
      ['reddit.com', 30],
      ['g2.com', 20],
      ['rival.com', 15],
      ['you.com', 5],
    ])
  })

  it('always keeps your site, adding it after the top rows when it falls outside', () => {
    const rows = topSources(STATS, 2)
    expect(rows.map(r => r.domain)).toEqual(['reddit.com', 'g2.com', 'you.com'])
    expect(rows.at(-1)?.isBrand).toBe(true)
  })

  it('is empty without citations', () => {
    expect(topSources({ ...STATS, total: 0, domains: [] })).toEqual([])
  })
})

describe('citationSplit', () => {
  it('splits citations into yours, competitors and everyone else', () => {
    expect(citationSplit(STATS)).toEqual({ brand: 5, competitor: 15, other: 80 })
  })
})

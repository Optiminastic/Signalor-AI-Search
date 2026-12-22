import { describe, expect, it } from 'vitest'

import { marketCitations } from '@/features/catalyst/market-citations'

describe('marketCitations', () => {
  const result = marketCitations({
    domains: [
      { domain: 'g2.com', citations: 2, naming: 0, category: 'marketplaces' },
      { domain: 'reddit.com', citations: 5, naming: 2, category: 'forums' },
      { domain: 'new.io', citations: 1, naming: 3, category: null },
      { domain: 'odd.io', citations: 2, naming: 1, category: 'unclassified' },
    ],
    total: 10,
    pending: 1,
  })

  it('sorts by citations, ties by name, with each share of every citation', () => {
    expect(result.rows.map(r => [r.domain, r.share])).toEqual([
      ['reddit.com', 50],
      ['g2.com', 20],
      ['odd.io', 20],
      ['new.io', 10],
    ])
  })

  it('keeps known types, treats unknown ones as still classifying', () => {
    expect(result.rows.map(r => r.category)).toEqual(['forums', 'marketplaces', null, null])
  })

  it('never counts more naming citations than citations', () => {
    expect(result.rows.find(r => r.domain === 'new.io')?.naming).toBe(1)
  })

  it('has no shares without citations', () => {
    const empty = marketCitations({
      domains: [{ domain: 'a.com', citations: 0, naming: 0, category: null }],
      total: 0,
      pending: 1,
    })
    expect(empty.rows[0]?.share).toBe(0)
  })
})

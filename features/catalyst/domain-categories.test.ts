import { describe, expect, it } from 'vitest'

import {
  DOMAIN_CATEGORIES,
  domainAnalysis,
  isDomainCategory,
} from '@/features/catalyst/domain-categories'

describe('domainAnalysis', () => {
  const analysis = domainAnalysis([
    { domain: 'g2.com', citations: 10, category: 'brand' },
    { domain: 'capterra.com', citations: 20, category: 'brand' },
    { domain: 'mit.edu', citations: 10, category: 'institutional' },
    { domain: 'reddit.com', citations: 0, category: 'forums' },
    { domain: 'unknown.io', citations: 15, category: null },
  ])

  it('groups domains by source type, biggest first, with shares of classified citations', () => {
    expect(analysis.categories.map(c => [c.category, c.citations, c.share])).toEqual([
      ['brand', 30, 75],
      ['institutional', 10, 25],
      ['forums', 0, 0],
    ])
  })

  it('lists each type domains most-cited first', () => {
    expect(analysis.categories[0]?.domains.map(d => d.domain)).toEqual(['capterra.com', 'g2.com'])
  })

  it('keeps sites still being classified apart from classified ones', () => {
    expect(analysis.pending).toBe(1)
    expect(analysis.domainCount).toBe(4)
  })

  it('is empty without domains', () => {
    expect(domainAnalysis([])).toEqual({ categories: [], pending: 0, domainCount: 0, total: 0 })
  })
})

describe('isDomainCategory', () => {
  it('accepts only the thirteen source types', () => {
    expect(Object.keys(DOMAIN_CATEGORIES)).toHaveLength(13)
    for (const key of [
      'brand',
      'competitors',
      'reviews',
      'directories',
      'research',
      'video',
      'institutional',
    ]) {
      expect(isDomainCategory(key)).toBe(true)
    }
    for (const old of ['encyclopedia', 'education', 'unclassified', 'toString']) {
      expect(isDomainCategory(old)).toBe(false)
    }
  })
})

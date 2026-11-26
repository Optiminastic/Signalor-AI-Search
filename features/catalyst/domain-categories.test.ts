import { describe, expect, it } from 'vitest'

import { domainAnalysis, isDomainCategory } from '@/features/catalyst/domain-categories'

describe('domainAnalysis', () => {
  const analysis = domainAnalysis([
    { domain: 'github.com', citations: 10, category: 'technology' },
    { domain: 'stackoverflow.com', citations: 20, category: 'technology' },
    { domain: 'harvard.edu', citations: 10, category: 'education' },
    { domain: 'farmers.org', citations: 0, category: 'agriculture' },
    { domain: 'unknown.io', citations: 15, category: null },
  ])

  it('groups domains by category, biggest first, with shares of classified citations', () => {
    expect(analysis.categories.map(c => [c.category, c.citations, c.share])).toEqual([
      ['technology', 30, 75],
      ['education', 10, 25],
      ['agriculture', 0, 0],
    ])
  })

  it('lists each category domains most-cited first', () => {
    expect(analysis.categories[0]?.domains.map(d => d.domain)).toEqual([
      'stackoverflow.com',
      'github.com',
    ])
  })

  it('counts domains still being classified as pending, not in any category', () => {
    expect(analysis.pending).toBe(1)
    expect(analysis.domainCount).toBe(4)
  })

  it('is empty without domains', () => {
    expect(domainAnalysis([])).toEqual({ categories: [], pending: 0, domainCount: 0 })
  })
})

describe('isDomainCategory', () => {
  it('accepts only the known categories', () => {
    expect(isDomainCategory('agriculture')).toBe(true)
    expect(isDomainCategory('toString')).toBe(false)
    expect(isDomainCategory('crypto')).toBe(false)
  })
})

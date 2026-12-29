import { describe, expect, it } from 'vitest'

import {
  ALL_SITES,
  UNSORTED,
  categoryCounts,
  filterGaps,
  gapCategory,
  unsortedCount,
} from '@/features/catalyst/components/backlinks/gap-categories'
import { DOMAIN_CATEGORIES } from '@/features/catalyst/domain-categories'
import { citationGapSchema } from '@/lib/api/prompts'

function gap(domain: string, category: string | null): ReturnType<typeof citationGapSchema.parse> {
  return citationGapSchema.parse({ domain, category })
}

const GAPS = [
  gap('g2.com', 'reviews'),
  gap('capterra.com', 'reviews'),
  gap('forbes.com', 'news'),
  gap('x.io', null),
]

describe('gap categories', () => {
  it('always lists all 13 categories in order, zeros included', () => {
    const counts = categoryCounts(GAPS)
    expect(counts.map(c => c.value)).toEqual(Object.keys(DOMAIN_CATEGORIES))
    expect(counts).toHaveLength(13)
    expect(counts.find(c => c.value === 'reviews')?.count).toBe(2)
    expect(counts.find(c => c.value === 'forums')?.count).toBe(0)
  })

  it('treats an unknown or missing category as not yet sorted', () => {
    expect(gapCategory(gap('a.com', 'made-up'))).toBeNull()
    expect(gapCategory(gap('a.com', null))).toBeNull()
    expect(unsortedCount([...GAPS, gap('b.com', 'made-up')])).toBe(2)
  })

  it('filters by category, by unsorted and by all', () => {
    expect(filterGaps(GAPS, 'reviews').map(g => g.domain)).toEqual(['g2.com', 'capterra.com'])
    expect(filterGaps(GAPS, UNSORTED).map(g => g.domain)).toEqual(['x.io'])
    expect(filterGaps(GAPS, ALL_SITES)).toHaveLength(4)
  })

  it('reads a gap with no category from an older response as unsorted', () => {
    expect(citationGapSchema.parse({ domain: 'a.com' }).category).toBeNull()
  })
})

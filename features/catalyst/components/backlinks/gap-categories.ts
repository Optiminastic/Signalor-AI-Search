import {
  DOMAIN_CATEGORIES,
  isDomainCategory,
  type DomainCategory,
} from '@/features/catalyst/domain-categories'
import type { CitationGap } from '@/lib/api/prompts'

/** The filter value for every site, and for sites not yet labelled with a category. */
export const ALL_SITES = 'all'
export const UNSORTED = 'unsorted'
export type GapCategoryFilter = typeof ALL_SITES | typeof UNSORTED | DomainCategory

export interface CategoryCount {
  value: DomainCategory
  count: number
}

/** The gap's category when it is one of the 13 known ones, else null (still being labelled). */
export function gapCategory(gap: CitationGap): DomainCategory | null {
  return gap.category !== null && isDomainCategory(gap.category) ? gap.category : null
}

/** How many gaps each of the 13 categories holds, in the fixed category order (zeros kept). */
export function categoryCounts(gaps: CitationGap[]): CategoryCount[] {
  const counts = new Map<DomainCategory, number>()
  for (const gap of gaps) {
    const category = gapCategory(gap)
    if (category) counts.set(category, (counts.get(category) ?? 0) + 1)
  }
  return (Object.keys(DOMAIN_CATEGORIES) as DomainCategory[]).map(value => ({
    value,
    count: counts.get(value) ?? 0,
  }))
}

export function unsortedCount(gaps: CitationGap[]): number {
  return gaps.filter(gap => gapCategory(gap) === null).length
}

/** The gaps in one category, those not yet labelled, or all of them. */
export function filterGaps(gaps: CitationGap[], filter: GapCategoryFilter): CitationGap[] {
  if (filter === ALL_SITES) return gaps
  if (filter === UNSORTED) return gaps.filter(gap => gapCategory(gap) === null)
  return gaps.filter(gap => gapCategory(gap) === filter)
}

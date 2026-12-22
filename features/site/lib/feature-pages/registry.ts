import { BRAND_SENTIMENT } from './brand-sentiment'
import { CITATION_GAPS } from './citation-gaps'
import { FACT_CHECK } from './fact-check'
import { SEARCH_VOLUME } from './search-volume'
import type { FeaturePageContent } from './types'

/** The /features/[slug] pages, keyed by slug. */
export const FEATURE_PAGES: Record<string, FeaturePageContent> = {
  'brand-sentiment': BRAND_SENTIMENT,
  'citation-gap-analysis': CITATION_GAPS,
  'ai-search-volume': SEARCH_VOLUME,
  'fact-check': FACT_CHECK,
}

export const FEATURE_TABS: Array<{ path: string; label: string }> = [
  { path: BRAND_SENTIMENT.path, label: 'Brand sentiment' },
  { path: CITATION_GAPS.path, label: 'Citation gaps' },
  { path: SEARCH_VOLUME.path, label: 'Search demand' },
  { path: FACT_CHECK.path, label: 'Fact check' },
]

export function findFeaturePage(slug: string): FeaturePageContent | undefined {
  return Object.hasOwn(FEATURE_PAGES, slug) ? FEATURE_PAGES[slug] : undefined
}

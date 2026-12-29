import { BRAND_SENTIMENT } from './brand-sentiment'
import { CITATION_GAPS } from './citation-gaps'
import { FACT_CHECK } from './fact-check'
import { SEARCH_VOLUME } from './search-volume'
import { SITEMAP_AUDIT } from './sitemap-audit'
import type { FeaturePageContent } from './types'

/** The /features/[slug] pages, keyed by slug. */
export const FEATURE_PAGES: Record<string, FeaturePageContent> = {
  'brand-sentiment': BRAND_SENTIMENT,
  'citation-gap-analysis': CITATION_GAPS,
  'ai-search-volume': SEARCH_VOLUME,
  'fact-check': FACT_CHECK,
  'sitemap-audit': SITEMAP_AUDIT,
}

export function findFeaturePage(slug: string): FeaturePageContent | undefined {
  return Object.hasOwn(FEATURE_PAGES, slug) ? FEATURE_PAGES[slug] : undefined
}

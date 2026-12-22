/**
 * Signals > Market Intel, "Citations by domain": every site the AI engines cite for the
 * brand's tracked prompts, whether or not the answer names the brand. Pure: no React.
 */
import { isDomainCategory, type DomainCategory } from '@/features/catalyst/domain-categories'
import type { MarketCitationsResponse } from '@/lib/api/domains'

export interface MarketCitationRow {
  domain: string
  citations: number
  /** Citations in answers that name the brand. */
  naming: number
  /** Share of every citation, 0-100, one decimal. */
  share: number
  /** Null while the backend is still classifying it (or for an unknown type). */
  category: DomainCategory | null
}

export interface MarketCitations {
  /** Most cited first. */
  rows: MarketCitationRow[]
  total: number
  pending: number
}

export const EMPTY_MARKET_CITATIONS: MarketCitations = { rows: [], total: 0, pending: 0 }

function shareOf(citations: number, total: number): number {
  return total > 0 ? Math.round((citations / total) * 1000) / 10 : 0
}

/** The backend's rows with each domain's share, most cited first. */
export function marketCitations(response: MarketCitationsResponse): MarketCitations {
  const rows = response.domains
    .map(d => ({
      domain: d.domain,
      citations: d.citations,
      naming: Math.min(d.naming, d.citations),
      share: shareOf(d.citations, response.total),
      category: d.category && isDomainCategory(d.category) ? d.category : null,
    }))
    .sort((a, b) => b.citations - a.citations || a.domain.localeCompare(b.domain))
  return { rows, total: response.total, pending: response.pending }
}

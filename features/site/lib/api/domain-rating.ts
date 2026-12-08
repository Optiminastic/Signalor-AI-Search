import { isAxiosError } from 'axios'

import { apiClient } from '@/features/site/lib/api/client'

export interface DomainRatingResult {
  domain: string
  /** 0-100 Domain Rating, from DataForSEO's backlink index. */
  domain_rating: number
  /** Unique domains linking to it; null when the fallback source has none. */
  referring_domains: number | null
  backlinks: number | null
  /** False when no backlink data exists for the domain yet. */
  found: boolean
}

/**
 * Free Domain Rating lookup. Calls the backend from the browser, so its
 * per-visitor limits key on the visitor, not on our web server.
 */
export async function checkDomainRating(domain: string): Promise<DomainRatingResult> {
  try {
    const { data } = await apiClient.post<DomainRatingResult>(
      '/api/analyzer/tools/domain-rating/',
      {
        domain,
      },
    )
    return data
  } catch (err) {
    if (isAxiosError(err)) {
      if (err.response?.status === 429) {
        throw new Error("You've reached today's limit for free checks. Try again tomorrow.")
      }
      const detail = (err.response?.data as { detail?: unknown } | undefined)?.detail
      if (typeof detail === 'string' && detail) throw new Error(detail)
    }
    throw new Error("Couldn't fetch domain rating. Try again.")
  }
}

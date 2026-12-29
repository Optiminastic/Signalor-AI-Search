'use client'

import { useQuery } from '@tanstack/react-query'

import type { DomainAnalysisView } from '@/features/catalyst/components/overview/DomainAnalysisCard'
import {
  domainAnalysis,
  isDomainCategory,
  type CitedDomain,
} from '@/features/catalyst/domain-categories'
import {
  getDomainAnalysis,
  getMarketCitations,
  type DomainAnalysisResponse,
} from '@/lib/api/domains'

/** How often to re-check while the backend is still classifying domains. */
const PENDING_POLL_MS = 5_000

/** The cited sites and whether they come from answers naming the brand or from all of them. */
interface CitedSites extends Pick<DomainAnalysisResponse, 'domains' | 'pending'> {
  fromAllAnswers: boolean
}

/**
 * Sites cited in answers that name the brand. When no answer does (or none cites a
 * source), the sites cited in every answer instead: they are where to get listed.
 */
async function citedSites(slug: string): Promise<CitedSites> {
  const naming = await getDomainAnalysis(slug)
  if (naming.domains.length > 0) return { ...naming, fromAllAnswers: false }
  return { ...(await getMarketCitations(slug)), fromAllAnswers: true }
}

/** Backend rows to the card's shape; an unknown category string is treated as not yet classified. */
export function toCitedDomains(response: Pick<DomainAnalysisResponse, 'domains'>): CitedDomain[] {
  return response.domains.map(d => ({
    domain: d.domain,
    citations: d.citations,
    category: d.category && isDomainCategory(d.category) ? d.category : null,
  }))
}

/** The Domain analysis card's data for a run; polls until every domain has a category. */
export function useDomainAnalysis(slug: string | undefined): DomainAnalysisView {
  const query = useQuery({
    queryKey: ['catalyst', 'domains', 'or-all', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => citedSites(slug as string),
    refetchInterval: q => ((q.state.data?.pending ?? 0) > 0 ? PENDING_POLL_MS : false),
  })
  return {
    data: domainAnalysis(query.data ? toCitedDomains(query.data) : []),
    fromAllAnswers: query.data?.fromAllAnswers ?? false,
    isLoading: query.isLoading,
    isError: query.isError,
  }
}

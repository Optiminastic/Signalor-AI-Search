'use client'

import { useQuery } from '@tanstack/react-query'

import type { DomainAnalysisView } from '@/features/catalyst/components/overview/DomainAnalysisCard'
import {
  domainAnalysis,
  isDomainCategory,
  type CitedDomain,
} from '@/features/catalyst/domain-categories'
import { getDomainAnalysis, type DomainAnalysisResponse } from '@/lib/api/domains'

/** How often to re-check while the backend is still classifying domains. */
const PENDING_POLL_MS = 5_000

/** Backend rows to the card's shape; an unknown category string is treated as not yet classified. */
export function toCitedDomains(response: DomainAnalysisResponse): CitedDomain[] {
  return response.domains.map(d => ({
    domain: d.domain,
    citations: d.citations,
    category: d.category && isDomainCategory(d.category) ? d.category : null,
  }))
}

/** The Domain analysis card's data for a run; polls until every domain has a category. */
export function useDomainAnalysis(slug: string | undefined): DomainAnalysisView {
  const query = useQuery({
    queryKey: ['catalyst', 'domains', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getDomainAnalysis(slug as string),
    refetchInterval: q => ((q.state.data?.pending ?? 0) > 0 ? PENDING_POLL_MS : false),
  })
  return {
    data: domainAnalysis(query.data ? toCitedDomains(query.data) : []),
    isLoading: query.isLoading,
    isError: query.isError,
  }
}

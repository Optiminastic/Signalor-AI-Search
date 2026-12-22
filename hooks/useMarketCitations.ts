'use client'

import { useQuery } from '@tanstack/react-query'

import {
  EMPTY_MARKET_CITATIONS,
  marketCitations,
  type MarketCitations,
} from '@/features/catalyst/market-citations'
import { getMarketCitations } from '@/lib/api/domains'

/** How often to re-check while the backend is still classifying domains. */
const PENDING_POLL_MS = 5_000

interface MarketCitationsView {
  data: MarketCitations
  isLoading: boolean
  isError: boolean
}

/** Every domain cited in the brand's AI answers (Market Intel); polls while classifying. */
export function useMarketCitations(slug: string | undefined): MarketCitationsView {
  const query = useQuery({
    queryKey: ['catalyst', 'cited-domains', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getMarketCitations(slug as string),
    refetchInterval: q => ((q.state.data?.pending ?? 0) > 0 ? PENDING_POLL_MS : false),
  })
  return {
    data: query.data ? marketCitations(query.data) : EMPTY_MARKET_CITATIONS,
    isLoading: query.isLoading,
    isError: query.isError,
  }
}

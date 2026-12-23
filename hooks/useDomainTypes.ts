'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { domainTypes, type DomainTypes } from '@/features/catalyst/overview-citation-changes'
import { getMarketCitations } from '@/lib/api/domains'

/** How often to re-check while the backend is still classifying domains, and for how long. */
const PENDING_POLL_MS = 5_000
const MAX_POLLS = 12

/** What kind of site every cited domain is (all answers, not only those naming the brand). */
export function useDomainTypes(slug: string | undefined): DomainTypes {
  const { data } = useQuery({
    queryKey: ['catalyst', 'cited-domains', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getMarketCitations(slug as string),
    // A site the classifier can't place stays pending for good, so stop asking after a minute.
    refetchInterval: q =>
      (q.state.data?.pending ?? 0) > 0 && q.state.dataUpdateCount < MAX_POLLS
        ? PENDING_POLL_MS
        : false,
  })
  return useMemo(() => domainTypes(data?.domains ?? []), [data])
}

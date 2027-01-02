import { useQuery } from '@tanstack/react-query'

import { getCitedSites, type CitedSitesSummary } from '@/lib/api/cited-sites'

/** How soon to ask again while the sites are being sorted. */
const SORTING_POLL_MS = 4_000

/** The sites AI cited instead of naming the brand; pass no slug to skip the request.
 * Undefined until the sites are sorted. */
export function useCitedSites(slug: string | undefined): CitedSitesSummary | undefined {
  const { data } = useQuery<CitedSitesSummary>({
    queryKey: ['catalyst', 'cited-sites', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getCitedSites(slug as string),
    refetchInterval: query => (query.state.data?.sorting ? SORTING_POLL_MS : false),
  })
  return data?.sorting ? undefined : data
}

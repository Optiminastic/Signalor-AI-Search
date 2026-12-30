import { useQuery } from '@tanstack/react-query'

import { getCitedSites, type CitedSitesSummary } from '@/lib/api/cited-sites'

/** The sites AI cited instead of naming the brand; pass no slug to skip the request. */
export function useCitedSites(slug: string | undefined): CitedSitesSummary | undefined {
  const { data } = useQuery<CitedSitesSummary>({
    queryKey: ['catalyst', 'cited-sites', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getCitedSites(slug as string),
  })
  return data
}

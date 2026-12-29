'use client'

import { useQuery } from '@tanstack/react-query'

import { inspectCitedPage, type CitedPage } from '@/lib/api/cited-urls'

interface UseCitedPageResult {
  data: CitedPage | undefined
  isLoading: boolean
  isError: boolean
}

/** One cited page read and compared with the brand's own. Fetched only while a page is open. */
export function useCitedPage(
  slug: string | undefined,
  url: string | null,
  engine: string,
): UseCitedPageResult {
  const query = useQuery({
    queryKey: ['catalyst', 'cited-page', slug ?? '', url ?? '', engine],
    enabled: Boolean(slug && url),
    queryFn: () => inspectCitedPage(slug as string, url as string, engine),
    // Pages are cached for a week on the server; the answer does not change while it is open.
    staleTime: 10 * 60 * 1000,
    retry: false,
  })
  return { data: query.data, isLoading: query.isLoading, isError: query.isError }
}

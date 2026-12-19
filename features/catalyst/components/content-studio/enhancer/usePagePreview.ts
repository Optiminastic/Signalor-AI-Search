'use client'

import { useQuery, type UseQueryResult } from '@tanstack/react-query'

import { getPagePreview } from '@/lib/api/content-sections'

interface Options {
  slug: string | undefined
  email: string | undefined
  url: string
}

/** The script-free copy of the chosen page. The server caches it for an hour. */
export function usePagePreview({ slug, email, url }: Options): UseQueryResult<string> {
  return useQuery({
    queryKey: ['content-sections', 'preview', slug, url],
    enabled: Boolean(slug && email && url),
    queryFn: () => getPagePreview(slug as string, email as string, url),
    staleTime: 10 * 60_000,
    retry: 1,
  })
}

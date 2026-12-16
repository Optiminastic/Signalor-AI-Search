'use client'

import { useQuery } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { getCitedUrls, type CitedUrls } from '@/lib/api/cited-urls'

interface CitedUrlsResult {
  data: CitedUrls | undefined
  isLoading: boolean
  isError: boolean
}

/** The pages AI answers cite for the active brand, over the last `days`. */
export function useCitedUrls(days: number): CitedUrlsResult {
  const { slug } = useActiveProject()
  const query = useQuery({
    queryKey: ['catalyst', 'cited-urls', slug ?? '', days],
    enabled: Boolean(slug),
    queryFn: () => getCitedUrls(slug as string, days),
  })
  return { data: query.data, isLoading: query.isLoading, isError: query.isError }
}

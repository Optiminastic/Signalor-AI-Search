'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { useIsPlatformViewer } from '@/hooks/usePlatformViewer'
import type { Paging } from '@/lib/api/paging'
import { getPlatformActivity, type ActivityEvent } from '@/lib/api/platformActivity'

/**
 * The staff activity feed, refreshed every 30 seconds while it's on screen. With
 * paging, one page of the full list (the previous page stays shown while the next
 * one loads).
 */
export function usePlatformActivity(paging?: Paging): {
  events: ActivityEvent[]
  total: number
  isLoading: boolean
  isError: boolean
} {
  const isViewer = useIsPlatformViewer()
  const result = useQuery({
    queryKey: ['platform', 'activity', paging?.page ?? 0, paging?.pageSize ?? 0],
    queryFn: () => getPlatformActivity(paging),
    enabled: isViewer,
    refetchInterval: 30_000,
    staleTime: 15_000,
    placeholderData: paging ? keepPreviousData : undefined,
  })
  return {
    events: result.data?.events ?? [],
    total: result.data?.total ?? 0,
    isLoading: result.isLoading,
    isError: result.isError,
  }
}

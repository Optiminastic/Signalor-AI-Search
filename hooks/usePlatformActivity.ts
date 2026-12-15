'use client'

import { useQuery } from '@tanstack/react-query'

import { useIsPlatformViewer } from '@/hooks/usePlatformViewer'
import { getPlatformActivity, type ActivityEvent } from '@/lib/api/platformActivity'

/** The staff activity feed, refreshed every 30 seconds while it's on screen. */
export function usePlatformActivity(): {
  events: ActivityEvent[]
  isLoading: boolean
  isError: boolean
} {
  const isViewer = useIsPlatformViewer()
  const result = useQuery({
    queryKey: ['platform', 'activity'],
    queryFn: getPlatformActivity,
    enabled: isViewer,
    refetchInterval: 30_000,
    staleTime: 15_000,
  })
  return { events: result.data ?? [], isLoading: result.isLoading, isError: result.isError }
}

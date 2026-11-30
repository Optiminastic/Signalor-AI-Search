'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { SAMPLE_REVIEWS } from '@/features/catalyst/signals/reviews-sample'
import { useActiveProject } from '@/hooks/useActiveProject'
import { ApiError } from '@/lib/api/client'
import { getReviews, refreshReviews, type Reviews } from '@/lib/api/reviews'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'
const RUNNING_POLL_MS = 15000

export interface ReviewsState {
  data: Reviews | null
  isLoading: boolean
  isError: boolean
  running: boolean
  refresh: () => void
  refreshError: string | null
}

const isRunning = (d: Reviews | undefined): boolean => d?.last_refresh?.status === 'running'

function reason(error: unknown): string | null {
  if (!error) return null
  return error instanceof ApiError ? error.message : 'Couldn’t refresh reviews.'
}

const DEMO_STATE: ReviewsState = {
  data: SAMPLE_REVIEWS,
  isLoading: false,
  isError: false,
  running: false,
  refresh: () => undefined,
  refreshError: null,
}

/** Shopping > Reviews: the latest ratings and reviews (polled while a refresh runs) and refreshing. */
export function useReviews(): ReviewsState {
  const { slug } = useActiveProject()
  const qc = useQueryClient()
  const key = ['catalyst', 'reviews', slug ?? '']
  const query = useQuery({
    queryKey: key,
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getReviews(slug as string),
    refetchInterval: q => (isRunning(q.state.data) ? RUNNING_POLL_MS : false),
  })
  const refresh = useMutation({
    mutationFn: () => refreshReviews(slug as string),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  })
  if (DEMO) return DEMO_STATE
  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    running: refresh.isPending || isRunning(query.data),
    refresh: () => refresh.mutate(),
    refreshError: reason(refresh.error),
  }
}

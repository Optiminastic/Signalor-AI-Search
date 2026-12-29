'use client'

import { useQuery } from '@tanstack/react-query'

import { getGeoPillars, type GeoPillars } from '@/lib/api/geo-pillars'

const MEASURING_POLL_MS = 15000

interface UseGeoPillarsResult {
  data: GeoPillars | undefined
  isLoading: boolean
  isError: boolean
}

/** The run's ten GEO pillars; asks again while they are still being measured. */
export function useGeoPillars(slug: string | undefined): UseGeoPillarsResult {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['catalyst', 'geo-pillars', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getGeoPillars(slug as string),
    refetchInterval: q => (q.state.data?.status === 'measuring' ? MEASURING_POLL_MS : false),
  })
  return { data, isLoading, isError }
}

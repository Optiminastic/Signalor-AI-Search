'use client'

import { useQuery } from '@tanstack/react-query'

import { SAMPLE_PICKUP } from '@/features/catalyst/plan/pickup-sample'
import { pickupWindow } from '@/features/catalyst/plan/pickup-view-model'
import type { PickupWindow } from '@/features/catalyst/plan/plan-forecast'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getPickup, type Pickup } from '@/lib/api/pickup'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'
const STALE_MS = 30 * 60 * 1000 // the backend caches for an hour

export interface PickupForecastState {
  data: Pickup | null
  window: PickupWindow
  isLoading: boolean
}

/** The brand's measured AI pickup window (the 14–21 day estimate until there's data). */
export function usePickupForecast(): PickupForecastState {
  const { slug } = useActiveProject()
  const query = useQuery({
    queryKey: ['catalyst', 'pickup', slug ?? ''],
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getPickup(slug as string),
    staleTime: STALE_MS,
  })
  const data = DEMO ? SAMPLE_PICKUP : (query.data ?? null)
  return { data, window: pickupWindow(data), isLoading: !DEMO && query.isLoading }
}

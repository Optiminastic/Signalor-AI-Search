'use client'

import { useEffect, useState } from 'react'

import type { PlanAvailability } from '@/features/site/components/pricing/plan-sale'
import { getPlanAvailability } from '@/features/site/lib/api/plan-availability'

/** The plans that can be bought now, or null until the answer arrives. */
export function usePlanAvailability(): PlanAvailability | null {
  const [availability, setAvailability] = useState<PlanAvailability | null>(null)

  useEffect(() => {
    let stale = false
    void getPlanAvailability().then(found => {
      if (!stale) setAvailability(found)
    })
    return () => {
      stale = true
    }
  }, [])

  return availability
}

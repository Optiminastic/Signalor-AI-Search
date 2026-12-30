'use client'

import { useEffect, useState } from 'react'

import type { PlanAvailability } from '@/features/site/components/pricing/plan-sale'
import { getPlanAvailability } from '@/features/site/lib/api/plan-availability'

/** The plans that can be bought now. Empty until the answer arrives, so nothing is offered early. */
export function usePlanAvailability(): PlanAvailability {
  const [availability, setAvailability] = useState<PlanAvailability>({})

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

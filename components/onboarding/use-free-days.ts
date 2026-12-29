import { useEffect, useState } from 'react'

import { subscriptionGate } from '@/services/onboarding.service'

/** Days of free access this account's first analysis unlocks, 0 until known or when none. */
export function useFreeDays(email: string): number {
  const [days, setDays] = useState(0)

  useEffect(() => {
    if (!email) return
    let active = true
    void subscriptionGate(email).then(gate => {
      if (active) setDays(gate.freeDays)
    })
    return () => {
      active = false
    }
  }, [email])

  return days
}

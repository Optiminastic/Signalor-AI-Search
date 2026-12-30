'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  isPricingRegion,
  regionForCountry,
  regionFromTimezone,
  type PricingRegion,
} from '@/features/site/components/pricing/regions'
import { fetchCountryCode } from '@/features/site/lib/api/geo'

const STORAGE_KEY = 'signalor.pricing.region'

function readSavedRegion(): PricingRegion | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return isPricingRegion(saved) ? saved : null
  } catch {
    return null
  }
}

function saveRegion(region: PricingRegion): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, region)
  } catch {
    /* private mode: the choice just lasts for this visit */
  }
}

/**
 * Which country's prices to show. A choice the visitor made wins. Otherwise the timezone gives
 * a first guess straight away and the IP lookup settles it. Starts on Global so the server and
 * the first browser render agree.
 */
export function usePricingRegion(): {
  region: PricingRegion
  select: (region: PricingRegion) => void
} {
  const [region, setRegion] = useState<PricingRegion>('GLOBAL')

  useEffect(() => {
    const saved = readSavedRegion()
    if (saved) {
      setRegion(saved)
      return
    }
    const guess = regionFromTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone)
    if (guess) setRegion(guess)

    let stale = false
    void fetchCountryCode().then(code => {
      if (!stale && code) setRegion(regionForCountry(code))
    })
    return () => {
      stale = true
    }
  }, [])

  const select = useCallback((next: PricingRegion): void => {
    setRegion(next)
    saveRegion(next)
  }, [])

  return { region, select }
}

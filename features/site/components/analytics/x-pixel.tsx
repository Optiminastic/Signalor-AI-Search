'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { useConsentStore } from '@/features/site/lib/stores/consent-store'
import { trackXPageView } from '@/features/site/lib/x-pixel'

/**
 * Loads the X Pixel once the visitor has accepted marketing cookies, and reports a page view
 * for the first page and for every page they move to. Mount once in the site layout.
 */
export function XPixel(): null {
  const marketing = useConsentStore(s => s.marketing)
  const hydrated = useConsentStore(s => s.hydrated)
  const pathname = usePathname()

  useEffect(() => {
    if (!hydrated || !marketing) return
    trackXPageView()
  }, [hydrated, marketing, pathname])

  return null
}

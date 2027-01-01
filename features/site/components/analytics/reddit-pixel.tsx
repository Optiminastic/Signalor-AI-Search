'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { startRedditPixel, trackRedditEvent } from '@/features/site/lib/reddit-pixel'
import { useConsentStore } from '@/features/site/lib/stores/consent-store'

/**
 * Loads the Reddit Pixel once the visitor has accepted marketing cookies, and reports a page
 * visit for the first page and for every page they move to. Mount once in the site layout.
 */
export function RedditPixel(): null {
  const marketing = useConsentStore(s => s.marketing)
  const hydrated = useConsentStore(s => s.hydrated)
  const pathname = usePathname()

  useEffect(() => {
    if (!hydrated || !marketing) return
    if (startRedditPixel()) trackRedditEvent('PageVisit')
  }, [hydrated, marketing, pathname])

  return null
}

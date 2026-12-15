'use client'

import Script from 'next/script'
import { useEffect, useRef } from 'react'

import { consentUpdate, GOOGLE_ADS_ID } from '@/features/site/lib/google-ads'
import { useConsentStore } from '@/features/site/lib/stores/consent-store'

/**
 * Google Ads tag (gtag.js) with Google Consent Mode v2.
 *
 * The tag loads on every page so Google can detect it, but every consent type
 * starts as "denied": until the visitor accepts, conversions are sent as
 * cookieless pings that Google Ads models. Accepting (or a choice saved on an
 * earlier visit) updates consent to "granted"; rejecting keeps it denied.
 */
export function GoogleAdsTag(): JSX.Element | null {
  const marketing = useConsentStore(s => s.marketing)
  const analytics = useConsentStore(s => s.analytics)
  const hydrated = useConsentStore(s => s.hydrated)
  const initial = useRef<string | null>(null)

  // Later consent changes; the first state is applied by ConsentModeDefaults at page start.
  useEffect(() => {
    if (!hydrated) return
    const update = JSON.stringify(consentUpdate({ marketing, analytics }))
    if (initial.current === null) {
      initial.current = update
      return
    }
    window.gtag?.('consent', 'update', consentUpdate({ marketing, analytics }))
  }, [hydrated, marketing, analytics])

  if (!hydrated) return null

  return (
    <>
      <Script id="google-ads" strategy="afterInteractive">
        {`window.gtag('config', '${GOOGLE_ADS_ID}');`}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
        strategy="afterInteractive"
      />
    </>
  )
}

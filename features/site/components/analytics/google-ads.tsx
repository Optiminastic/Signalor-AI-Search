'use client'

import Script from 'next/script'

import { GOOGLE_ADS_ID } from '@/features/site/lib/google-ads'
import { useConsentStore } from '@/features/site/lib/stores/consent-store'

/**
 * Google Ads tag (gtag.js), gated behind the user's marketing consent. It
 * shares `window.dataLayer` and `gtag` with Google Analytics, so loading both
 * is safe. Conversions are sent with `reportLeadConversion`.
 */
export function GoogleAdsTag(): JSX.Element | null {
  const marketing = useConsentStore(s => s.marketing)
  const hydrated = useConsentStore(s => s.hydrated)

  if (!hydrated || !marketing) return null

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-ads" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GOOGLE_ADS_ID}');
        `}
      </Script>
    </>
  )
}

import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import type React from 'react'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'

import { QueryProvider } from '@/components/providers/query-provider'
import { Amplitude } from '@/features/site/amplitude'
import { AffiliateCapture } from '@/features/site/components/analytics/affiliate-capture'
import { AhrefsAnalytics } from '@/features/site/components/analytics/ahrefs-analytics'
import { ConsentModeDefaults } from '@/features/site/components/analytics/consent-mode-defaults'
import { ClarityInit } from '@/features/site/components/analytics/clarity'
import { GitBookWidget } from '@/features/site/components/analytics/gitbook-widget'
import { GoogleAdsTag } from '@/features/site/components/analytics/google-ads'
import { GoogleAnalytics } from '@/features/site/components/analytics/google-analytics'
import { RedditPixel } from '@/features/site/components/analytics/reddit-pixel'
import { ReferralCapture } from '@/features/site/components/analytics/referral-capture'
import { XPixel } from '@/features/site/components/analytics/x-pixel'
import { CookieConsentBanner } from '@/features/site/components/cookies/cookie-consent'
import { ChunkReloadGuard } from '@/features/site/components/system/chunk-reload-guard'
import { SiteMotionConfig } from '@/features/site/components/motion/site-motion-config'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import {
  buildMetadata,
  organizationJsonLd,
  siteNavigationJsonLd,
  softwareApplicationJsonLd,
  websiteJsonLd,
} from '@/features/site/lib/seo'

import '../globals.css'

export const metadata: Metadata = {
  ...buildMetadata({ path: '/' }),
  title: {
    default: 'Signalor.ai | AI search visibility & GEO platform',
    template: '%s | Signalor.ai',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
}

// The customer site's layout: its styles, trackers, structured data and providers.
// The document shell (<html>, <body>, font) is the root layout's, shared with the
// staff console, which must load none of this.
export default function SiteLayout({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <>
      {/* React hoists these <link>s into <head>. */}
      <link
        rel="alternate"
        type="application/rss+xml"
        title="Signalor.ai Blog"
        href="/blog/rss.xml"
      />
      <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
      {/* First, so Google sees consent defaults before any tag. */}
      <ConsentModeDefaults />
      <JsonLd id="ld-organization" data={organizationJsonLd()} />
      <JsonLd id="ld-website" data={websiteJsonLd()} />
      <JsonLd id="ld-software" data={softwareApplicationJsonLd()} />
      <JsonLd id="ld-sitenav" data={siteNavigationJsonLd()} />
      <ChunkReloadGuard />
      <Amplitude />
      <ClarityInit />
      <GoogleAnalytics />
      <GoogleAdsTag />
      <RedditPixel />
      <XPixel />
      <AhrefsAnalytics />
      {/* <GitBookWidget /> */}
      <Suspense fallback={null}>
        <ReferralCapture />
        <AffiliateCapture />
      </Suspense>
      {/* Scroll reveals start hidden; without JavaScript, show everything. */}
      <noscript>
        <style>
          {'[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}'}
        </style>
      </noscript>
      <QueryProvider>
        <SiteMotionConfig>{children}</SiteMotionConfig>
      </QueryProvider>
      <CookieConsentBanner />
      <Analytics />
      <SpeedInsights />
    </>
  )
}

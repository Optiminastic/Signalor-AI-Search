import type { Metadata } from 'next'

import { GetLanding } from '@/features/get/components/GetLanding'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import {
  AGGREGATE_RATING,
  breadcrumbJsonLd,
  buildMetadata,
  SITE_BRAND,
  SITE_URL,
} from '@/features/site/lib/seo'

export const metadata: Metadata = {
  ...buildMetadata({
    description:
      'Signalor.ai scores, monitors, and improves how ChatGPT, Claude, Gemini, Perplexity, and Google AI cite your brand. Free GEO + AEO audit, paste any URL to start.',
    path: '/',
  }),
  // Absolute title bypasses the root "%s | Signalor.ai" template so the brand
  // leads the SERP (helps the brand-term ranking) without a redundant suffix.
  title: { absolute: 'Signalor.ai | AI Visibility & GEO Platform for AI Search' },
}

const homeProductJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: SITE_BRAND,
  description:
    'GEO and AEO platform that scores how AI engines cite your brand and ships prioritized fixes.',
  brand: { '@type': 'Brand', name: 'Signalor.ai' },
  url: SITE_URL,
  image: `${SITE_URL}/icon.svg`,
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'INR',
    lowPrice: '0',
    highPrice: '25000',
    offerCount: 4,
    url: `${SITE_URL}/pricing`,
  },
  aggregateRating: AGGREGATE_RATING,
  // No `review` array: it was built from TESTIMONIALS, and the testimonials
  // section no longer renders on this page. Review markup must describe content
  // the visitor can actually see, so emitting it without the quotes on the page
  // is structured-data spam rather than an oversight.
}

export default function HomePage(): JSX.Element {
  return (
    <>
      <JsonLd id="ld-home-breadcrumb" data={breadcrumbJsonLd([{ name: 'Home', path: '/' }])} />
      <JsonLd id="ld-home-product" data={homeProductJsonLd} />
      <GetLanding />
    </>
  )
}

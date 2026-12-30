import type { Metadata } from 'next'

import { AGENCY_PLANS, PLANS, type PlanConfig } from '@/features/site/components/pricing/plans'
import { REGIONAL_PLANS } from '@/features/site/components/pricing/regional-plans'
import { JsonLd } from '@/features/site/components/seo/json-ld'
import { PRICING_FAQ_ITEMS } from '@/features/site/lib/pricing-marketing-content'
import {
  breadcrumbJsonLd,
  buildMetadata,
  faqJsonLd,
  SITE_BRAND,
  SITE_URL,
} from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Pricing, GEO + AEO platform plans',
  description:
    'signalor.ai pricing for AI visibility and GEO. Start free, then Basic, Plus or Max for a brand, or an agency plan for several client brands. Prices in rupees, pounds or US dollars a month by country.',
  path: '/pricing',
})

const AVAILABLE = 'https://schema.org/InStock'
const NOT_YET_SOLD = 'https://schema.org/PreOrder'

/** One schema.org offer per plan, from the same data the page shows. A custom plan has no price. */
function offerFor(plan: PlanConfig): Record<string, string> {
  return {
    '@type': 'Offer',
    name: plan.label,
    ...(plan.price === null ? {} : { price: String(plan.price) }),
    priceCurrency: plan.currency,
    url: `${SITE_URL}/pricing`,
    availability: plan.comingSoon ? NOT_YET_SOLD : AVAILABLE,
    category: 'subscription',
  }
}

const pricingProductJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: SITE_BRAND,
  description: 'Generative Engine Optimization and AI visibility platform for brands and agencies.',
  brand: { '@type': 'Brand', name: 'signalor.ai' },
  url: `${SITE_URL}/pricing`,
  offers: [...PLANS, ...AGENCY_PLANS, ...REGIONAL_PLANS].map(offerFor),
}

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        id="ld-pricing-breadcrumb"
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Pricing', path: '/pricing' },
        ])}
      />
      <JsonLd id="ld-pricing-product" data={pricingProductJsonLd} />
      <JsonLd id="ld-pricing-faq" data={faqJsonLd([...PRICING_FAQ_ITEMS])} />
      {children}
    </>
  )
}

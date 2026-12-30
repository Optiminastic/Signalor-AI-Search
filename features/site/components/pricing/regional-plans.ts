import { Rocket, Zap } from '@/features/site/components/icons'
import type { PricingAudience } from '@/features/site/components/pricing/audience-switch'
import {
  AGENCY_PLANS,
  PLANS,
  type PlanConfig,
  type PlanCurrency,
} from '@/features/site/components/pricing/plans'
import type { PricingRegion } from '@/features/site/components/pricing/regions'

/*
 * The plans for visitors outside India: one plan per audience, priced per country.
 * Source: the Subscription rows of the Signalor sheet (Base, Brand, Agency).
 *
 *   Base:   $29 global. The sheet gives no UK price, so the UK sees the dollar price for now.
 *   Brand:  £79.99 UK, $99 global.
 *   Agency: £67.99 UK, $84 global, per client brand (15% off the Brand price).
 *
 * Every plan is `comingSoon` until it has a payment product.
 */

type RegionalTier = 'individual' | 'brand' | 'agency'

type PlanBody = Omit<PlanConfig, 'price' | 'currency'>

const MONTH = '/month'

const BODIES: Record<RegionalTier, PlanBody> = {
  individual: {
    id: 'base',
    label: 'Base',
    period: MONTH,
    description: 'One brand, with any email address.',
    icon: Zap,
    cta: 'signup',
    comingSoon: true,
    features: [
      '1 brand, 1 seat',
      '5 money pages crawled each month',
      '10 buying-intent prompts, analysed every two weeks',
      '1 AI-drafted article a month',
      '5 outreach and reply drafts a month',
      '3 months of history',
      'Google Analytics and Search Console',
    ],
  },
  brand: {
    id: 'brand',
    label: 'Brand',
    period: MONTH,
    description: 'One brand and its team, with a work email address.',
    icon: Zap,
    popular: true,
    cta: 'signup',
    comingSoon: true,
    features: [
      '1 brand, 3 to 5 seats',
      'Work email required',
      'Full site crawl, 20 to 25+ pages',
      '25 to 30 prompts, analysed weekly',
      '12+ months of history',
      '1-click GitHub PR and CMS fixes',
      'Crawler logs, plan forecast and Slack alerts',
    ],
  },
  agency: {
    id: 'agency',
    label: 'Agency',
    priceNote: 'per client brand',
    period: MONTH,
    description: 'Run every client brand from one workspace.',
    icon: Rocket,
    cta: 'signup',
    comingSoon: true,
    features: [
      '15% off the Brand price for each client',
      'Client switcher and full role-based access',
      'Work email required',
      'Full crawl per client and a pooled client wallet',
      'White-label quarterly business review PDF',
      'Client sign-off and bulk off-page orders',
      'EU and GDPR data residency flag',
    ],
  },
}

interface RegionalPrice {
  price: number
  currency: PlanCurrency
}

const PRICES: Record<Exclude<PricingRegion, 'IN'>, Record<RegionalTier, RegionalPrice>> = {
  GB: {
    individual: { price: 29, currency: 'USD' },
    brand: { price: 79.99, currency: 'GBP' },
    agency: { price: 67.99, currency: 'GBP' },
  },
  GLOBAL: {
    individual: { price: 29, currency: 'USD' },
    brand: { price: 99, currency: 'USD' },
    agency: { price: 84, currency: 'USD' },
  },
}

function regionalPlan(region: Exclude<PricingRegion, 'IN'>, tier: RegionalTier): PlanConfig {
  return { ...BODIES[tier], ...PRICES[region][tier] }
}

/** Every plan shown outside India, for the page's search-engine price data. */
export const REGIONAL_PLANS: PlanConfig[] = (['GB', 'GLOBAL'] as const).flatMap(region =>
  (['individual', 'brand', 'agency'] as const).map(tier => regionalPlan(region, tier)),
)

/** The plans to show a visitor in `region` for the audience they picked. */
export function plansFor(region: PricingRegion, audience: PricingAudience): PlanConfig[] {
  if (region === 'IN') return audience === 'agency' ? AGENCY_PLANS : PLANS
  return [regionalPlan(region, audience)]
}

/** The one plan a landing card advertises: the cheapest paid plan for the audience. */
export function entryPlanFor(region: PricingRegion, audience: PricingAudience): PlanConfig {
  const plans = plansFor(region, audience)
  return plans.find(plan => plan.price !== null && plan.price > 0) ?? plans[0]
}

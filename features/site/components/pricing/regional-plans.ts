import type { PricingAudience } from '@/features/site/components/pricing/audience-switch'
import {
  AGENCY_PLANS,
  BRAND_MAX_PLAN,
  BRAND_PLANS,
  PLANS,
  type PlanConfig,
  type PlanCurrency,
} from '@/features/site/components/pricing/plans'
import type { PricingRegion } from '@/features/site/components/pricing/regions'

/*
 * Every country sees the same plans: Free, Basic, Plus and Max for an individual and for a
 * brand (each with its own Max), and Agency Basic, Agency Plus and Custom for an agency. Only
 * the price changes with the country.
 *
 * India's prices are in `plans.ts`. The pound and dollar prices below are NOT in the sheet for
 * this ladder, so they are derived from the sheet's own ratios and need confirming:
 *   - Base is Rs 2,499 = $29, so one dollar is about Rs 86, rounded to a friendly number.
 *   - Brand is 79.99 pounds = $99, so one pound is about 0.8 of a dollar price.
 * Change a number here and the pricing page, the home teaser and the landing cards follow.
 */

type OutsideIndia = Exclude<PricingRegion, 'IN'>

interface RegionalPrice {
  price: number
  /** The struck-through price shown beside a discounted one. */
  listPrice?: number
}

const CURRENCY: Record<OutsideIndia, PlanCurrency> = { GB: 'GBP', GLOBAL: 'USD' }

const PRICES: Record<OutsideIndia, Record<string, RegionalPrice>> = {
  GB: {
    basic: { price: 23 },
    plus: { price: 92, listPrice: 116 },
    max: { price: 232, listPrice: 464 },
    'brand-max': { price: 2_320, listPrice: 4_640 },
    'agency-basic': { price: 92 },
    'agency-plus': { price: 232 },
  },
  GLOBAL: {
    basic: { price: 29 },
    plus: { price: 115, listPrice: 145 },
    max: { price: 290, listPrice: 580 },
    'brand-max': { price: 2_900, listPrice: 5_800 },
    'agency-basic': { price: 115 },
    'agency-plus': { price: 290 },
  },
}

/** A plan with its price in the currency of `region`. Free and Custom keep their price. */
function priced(plan: PlanConfig, region: OutsideIndia): PlanConfig {
  const regional = PRICES[region][plan.id]
  if (!regional) return { ...plan, currency: CURRENCY[region], listPrice: undefined }
  return { ...plan, ...regional, currency: CURRENCY[region] }
}

function forRegion(plans: PlanConfig[], region: OutsideIndia): PlanConfig[] {
  return plans.map(plan => priced(plan, region))
}

const LADDERS: Record<PricingAudience, PlanConfig[]> = {
  individual: PLANS,
  brand: BRAND_PLANS,
  agency: AGENCY_PLANS,
}

/** Every plan shown outside India, for the page's search-engine price data. */
export const REGIONAL_PLANS: PlanConfig[] = (['GB', 'GLOBAL'] as const).flatMap(region => [
  ...forRegion(PLANS, region),
  ...forRegion([BRAND_MAX_PLAN], region),
  ...forRegion(AGENCY_PLANS, region),
])

/** The plans to show a visitor in `region` for the audience they picked. */
export function plansFor(region: PricingRegion, audience: PricingAudience): PlanConfig[] {
  const plans = LADDERS[audience]
  return region === 'IN' ? plans : forRegion(plans, region)
}

/** The one plan a landing card advertises: the cheapest paid plan for the audience. */
export function entryPlanFor(region: PricingRegion, audience: PricingAudience): PlanConfig {
  const plans = plansFor(region, audience)
  return plans.find(plan => plan.price !== null && plan.price > 0) ?? plans[0]
}

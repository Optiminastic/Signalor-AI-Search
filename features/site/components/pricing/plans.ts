import { Rocket, Zap } from '@/features/site/components/icons'

/*
 * The India plans shown on /pricing, shared with the home page teaser so prices can never drift.
 * Prices are monthly, in Indian rupees. Other countries see `regional-plans.ts`. A paid plan gets a
 * buy button when the backend lists a payment product for it in the visitor's currency
 * (`plan-sale.ts`).
 *
 * The in-app Plans card (Settings > Billing) reads the same plans from the backend catalogue,
 * `apps/accounts/plan_catalogue.py`. Change a number in both places.
 */

/** The currency a plan is priced in. */
export type PlanCurrency = 'INR' | 'GBP' | 'USD'

/** "signup" starts a free account; "contact" is a sales conversation. */
export type PlanCta = 'signup' | 'contact'

export interface PlanConfig {
  id: string
  label: string
  /** Monthly price in `currency`: 0 is free and `null` renders as "Custom". */
  price: number | null
  currency: PlanCurrency
  /** The struck-through price shown beside a discounted one. */
  listPrice?: number
  /** Extra qualifier under the price, e.g. "per brand". */
  priceNote?: string
  period: string
  description: string
  icon: typeof Zap
  popular?: boolean
  features: string[]
  cta: PlanCta
  ctaLabel?: string
}

const MONTH = '/month'

// ── An individual: one brand, any email address ────────────────────────────────────
export const PLANS: PlanConfig[] = [
  {
    id: 'free',
    label: 'Free',
    price: 0,
    currency: 'INR',
    period: '',
    description: 'Try it on one page. No card needed.',
    icon: Zap,
    cta: 'signup',
    ctaLabel: 'Start free',
    features: ['1 brand', '1 page analysed', 'AI visibility score'],
  },
  {
    id: 'basic',
    label: 'Basic',
    price: 2_500,
    currency: 'INR',
    period: MONTH,
    description: 'See where AI engines name you and what to fix first.',
    icon: Zap,
    cta: 'signup',
    features: [
      '5 pages analysed',
      '10 prompts to rank and track',
      'Analysis every two weeks',
      '500 credits a month',
      '1 free article',
    ],
  },
  {
    id: 'plus',
    label: 'Plus',
    price: 10_000,
    currency: 'INR',
    listPrice: 12_500,
    period: MONTH,
    description: 'Weekly tracking across more pages and prompts.',
    icon: Zap,
    popular: true,
    cta: 'signup',
    features: [
      '25 pages analysed',
      '20 prompts to rank and track',
      'Weekly analysis',
      '3,000 credits a month',
    ],
  },
  {
    id: 'max',
    label: 'Max',
    price: 25_000,
    currency: 'INR',
    listPrice: 50_000,
    period: MONTH,
    description: 'Up to 100 pages, tracked every day.',
    icon: Rocket,
    cta: 'signup',
    features: [
      'Up to 100 pages analysed',
      '50 prompts to rank and track',
      'Daily analysis',
      '5,000 credits a month',
    ],
  },
]

// ── A brand: one brand, work email required ────────────────────────────────────────
// Free, Basic and Plus are the individual's. Max is a brand's own plan: a whole site of up to
// 1,000 pages. It has its own id because it is sold at its own price.
export const BRAND_MAX_PLAN: PlanConfig = {
  id: 'brand-max',
  label: 'Max',
  price: 250_000,
  currency: 'INR',
  listPrice: 500_000,
  period: MONTH,
  description: 'Your whole site, tracked every day.',
  icon: Rocket,
  cta: 'signup',
  features: [
    'Up to 1,000 pages analysed',
    '50 prompts to rank and track',
    'Daily analysis',
    '50,000 credits a month',
  ],
}

const SHARED_WITH_INDIVIDUALS = 3
export const BRAND_PLANS: PlanConfig[] = [
  ...PLANS.slice(0, SHARED_WITH_INDIVIDUALS),
  BRAND_MAX_PLAN,
]

// ── An agency: several client brands, work email required ──────────────────────────
// The sheet gives agency plans a price and a brand count only, so the cards say no more.
export const AGENCY_PLANS: PlanConfig[] = [
  {
    id: 'agency-basic',
    label: 'Agency Basic',
    price: 10_000,
    currency: 'INR',
    priceNote: 'for 3 brands',
    period: MONTH,
    description: 'For a small agency running a few client brands.',
    icon: Zap,
    cta: 'signup',
    features: ['3 client brands', 'Client switcher', 'Work email required'],
  },
  {
    id: 'agency-plus',
    label: 'Agency Plus',
    price: 25_000,
    currency: 'INR',
    priceNote: 'for 5 brands',
    period: MONTH,
    description: 'For an agency with a growing client list.',
    icon: Zap,
    popular: true,
    cta: 'signup',
    features: ['5 client brands', 'Client switcher', 'Work email required'],
  },
  {
    id: 'agency-custom',
    label: 'Custom',
    price: null,
    currency: 'INR',
    period: '',
    description: 'More brands, or your own terms.',
    icon: Rocket,
    cta: 'contact',
    ctaLabel: 'Contact sales',
    features: ['As many brands as you need', 'Work email required', 'Talk to us about terms'],
  },
]

import { Rocket, Zap } from '@/features/site/components/icons'

/*
 * The plans sold on /pricing, shared with the home page teaser so prices can never drift.
 * Prices are monthly, in GBP; the pricing page converts them to the visitor's currency.
 */

export type PlanCta = 'checkout' | 'contact'

export interface PlanConfig {
  id: string
  label: string
  /** Base monthly price in GBP. `null` renders as "Custom" (Enterprise). */
  price: number | null
  /** Extra qualifier under the price, e.g. "per brand". */
  priceNote?: string
  period: string
  description: string
  icon: typeof Zap
  popular?: boolean
  features: string[]
  /** Optional "Everything in X, plus:" lead-in, matching the home page cards. */
  featuresLead?: string
  comingSoonFeatures?: string[]
  /** Not sold yet — renders a disabled "Coming soon" control instead of a CTA. */
  comingSoon?: boolean
  /** "checkout" → Dodo checkout; "contact" → Contact Sales. */
  cta: PlanCta
  ctaLabel?: string
}

// ── Individual flow ────────────────────────────────────────────────────────
export const PLANS: PlanConfig[] = [
  {
    id: 'starter',
    label: 'Self-Serve Brand',
    price: 79.99,
    period: '/month',
    description: 'Run it yourself — onboard, track, and improve your AI visibility.',
    icon: Zap,
    cta: 'checkout',
    features: [
      '1 brand / domain',
      '10 prompts to rank & track',
      'AI visibility score',
      'Prompt ranking across AI engines',
      'Competitor visibility tracking',
      'Recommendations & improvement guidance',
    ],
  },
  {
    id: 'enterprise',
    label: 'Enterprise',
    price: null,
    period: '',
    description: 'For larger brands with higher prompt, multi-domain, or support needs.',
    icon: Rocket,
    cta: 'contact',
    ctaLabel: 'Contact sales',
    features: [
      'Custom prompt volume',
      'Multiple brands / domains',
      'Advanced & dedicated support',
      'Choose the AI engines you track',
      'Preferred currency & billing terms',
    ],
  },
]

// ── Agency flow: one per-brand plan, billed per brand. The pricing page lets the
// buyer pick how many brands, so the total is this price times the brands. ──
export const AGENCY_PLANS: PlanConfig[] = [
  {
    id: 'agency-brand-10',
    label: 'Per Brand · 10 prompts',
    price: 69.99,
    priceNote: 'per brand',
    period: '/month',
    description: 'Each client brand you onboard, billed per brand.',
    icon: Zap,
    popular: true,
    cta: 'checkout',
    ctaLabel: 'Buy now',
    features: [
      '1 brand / domain',
      '10 prompts to rank & track',
      'AI visibility score & prompt ranking',
      'Competitor visibility tracking',
      '15% agency discount applied',
    ],
  },
]

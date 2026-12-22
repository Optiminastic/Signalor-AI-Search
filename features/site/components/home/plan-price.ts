import type { PlanConfig } from '@/features/site/components/pricing/plans'

/** Where a plan's button goes: buying happens on /pricing (it needs a session), the rest is a sales talk. */
export const PRICING_PATH = '/pricing'
export const CONTACT_SALES_PATH = '/contact-sales'

const GBP = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })

/** "£79.99", or "Custom" for a plan priced by conversation. */
export function planPriceLabel(plan: Pick<PlanConfig, 'price'>): string {
  return plan.price === null ? 'Custom' : GBP.format(plan.price)
}

export interface PlanAction {
  label: string
  /** Absent for plans that aren't sold yet. */
  href?: string
}

/** The button a plan card shows on the home page. */
export function planAction(plan: Pick<PlanConfig, 'cta' | 'ctaLabel' | 'comingSoon'>): PlanAction {
  if (plan.comingSoon) return { label: 'Coming soon' }
  if (plan.cta === 'contact')
    return { label: plan.ctaLabel ?? 'Contact sales', href: CONTACT_SALES_PATH }
  return { label: plan.ctaLabel ?? 'Get started', href: PRICING_PATH }
}

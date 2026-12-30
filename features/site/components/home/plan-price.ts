import type { PlanConfig } from '@/features/site/components/pricing/plans'

/** Where a plan's button goes: a free account starts at sign-up, the rest is a sales talk. */
export const SIGN_UP_PATH = '/sign-up'
export const CONTACT_SALES_PATH = '/contact-sales'

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** "Free", "Custom", or the monthly rupee price with Indian grouping, e.g. "₹2,50,000". */
export function planPriceLabel(plan: Pick<PlanConfig, 'price'>): string {
  if (plan.price === null) return 'Custom'
  return plan.price === 0 ? 'Free' : INR.format(plan.price)
}

/** The struck-through price, only when it is higher than the real one. */
export function planListPriceLabel(plan: Pick<PlanConfig, 'price' | 'listPrice'>): string | null {
  if (plan.listPrice === undefined || plan.price === null) return null
  return plan.listPrice > plan.price ? INR.format(plan.listPrice) : null
}

export interface PlanAction {
  label: string
  /** Absent for plans that aren't sold yet. */
  href?: string
}

/** The button a plan card shows. A plan that is not sold yet has a label and no link. */
export function planAction(plan: Pick<PlanConfig, 'cta' | 'ctaLabel' | 'comingSoon'>): PlanAction {
  if (plan.comingSoon) return { label: 'Coming soon' }
  if (plan.cta === 'contact')
    return { label: plan.ctaLabel ?? 'Contact sales', href: CONTACT_SALES_PATH }
  return { label: plan.ctaLabel ?? 'Get started', href: SIGN_UP_PATH }
}

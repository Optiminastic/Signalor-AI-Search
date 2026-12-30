import type { PlanConfig, PlanCurrency } from '@/features/site/components/pricing/plans'

/** Where a plan's button goes: a free account starts at sign-up, the rest is a sales talk. */
export const SIGN_UP_PATH = '/sign-up'
export const CONTACT_SALES_PATH = '/contact-sales'

const LOCALE: Record<PlanCurrency, string> = { INR: 'en-IN', GBP: 'en-GB', USD: 'en-US' }

/** Whole amounts have no decimals ("$29"); a price like 79.99 keeps its pence ("£79.99"). */
function formatMoney(amount: number, currency: PlanCurrency): string {
  return new Intl.NumberFormat(LOCALE[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

type Priced = Pick<PlanConfig, 'price' | 'currency'>

/** "Free", "Custom", or the monthly price in the plan's currency, e.g. "₹2,50,000" or "£79.99". */
export function planPriceLabel(plan: Priced): string {
  if (plan.price === null) return 'Custom'
  return plan.price === 0 ? 'Free' : formatMoney(plan.price, plan.currency)
}

/** The struck-through price, only when it is higher than the real one. */
export function planListPriceLabel(plan: Priced & Pick<PlanConfig, 'listPrice'>): string | null {
  if (plan.listPrice === undefined || plan.price === null) return null
  return plan.listPrice > plan.price ? formatMoney(plan.listPrice, plan.currency) : null
}

export interface PlanAction {
  label: string
  /** Absent for plans that aren't sold yet, and for ones bought through checkout. */
  href?: string
  /** The button starts a checkout instead of following a link. */
  checkout?: boolean
}

/**
 * The button a plan card shows. A plan on sale starts a checkout. One that is not sold yet has
 * a label and no link.
 */
export function planAction(
  plan: Pick<PlanConfig, 'cta' | 'ctaLabel' | 'comingSoon'> & { label?: string },
  onSale = false,
): PlanAction {
  if (onSale) return { label: `Get ${plan.label ?? 'this plan'}`, checkout: true }
  if (plan.comingSoon) return { label: 'Coming soon' }
  if (plan.cta === 'contact')
    return { label: plan.ctaLabel ?? 'Contact sales', href: CONTACT_SALES_PATH }
  return { label: plan.ctaLabel ?? 'Get started', href: SIGN_UP_PATH }
}

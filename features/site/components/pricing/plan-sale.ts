import type { PlanConfig, PlanCurrency } from '@/features/site/components/pricing/plans'

/** Each plan on sale, by the backend's plan key, with the currencies it can be bought in. */
export type PlanAvailability = Record<string, readonly PlanCurrency[]>

/** The backend's plan key: it writes `agency_basic` where the page id is `agency-basic`. */
export function checkoutPlanKey(plan: Pick<PlanConfig, 'id'>): string {
  return plan.id.replace('-', '_')
}

/**
 * Whether a plan can be bought as the visitor sees it. The plan needs a payment product in the
 * very currency its price is shown in, so nobody is shown pounds and charged dollars. The free
 * and custom plans are never bought on this page.
 */
export function isOnSale(
  plan: Pick<PlanConfig, 'id' | 'price' | 'currency'>,
  availability: PlanAvailability,
): boolean {
  if (plan.price === null || plan.price === 0) return false
  return availability[checkoutPlanKey(plan)]?.includes(plan.currency) ?? false
}

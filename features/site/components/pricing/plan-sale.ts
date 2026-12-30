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
 *
 * `null` means the answer has not arrived yet: a paid plan is offered meanwhile, so the page never
 * flashes a dead button. The backend still refuses a checkout for a plan it has no product for.
 */
export function isOnSale(
  plan: Pick<PlanConfig, 'id' | 'price' | 'currency'>,
  availability: PlanAvailability | null,
): boolean {
  if (plan.price === null || plan.price === 0) return false
  if (availability === null) return true
  return availability[checkoutPlanKey(plan)]?.includes(plan.currency) ?? false
}

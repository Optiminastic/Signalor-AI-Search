import { planAction, planListPriceLabel } from '@/features/site/components/home/plan-price'
import type { PricingAudience } from '@/features/site/components/pricing/audience-switch'
import type { PlanConfig } from '@/features/site/components/pricing/plans'

/*
 * The plans themselves, their prices per country and what is on sale come from /pricing's
 * `plans.ts` and `regional-plans.ts`. Only this page's own views of them live here.
 */

export interface Audience {
  id: PricingAudience
  label: string
}

export const AUDIENCES: readonly [Audience, ...Audience[]] = [
  { id: 'individual', label: 'Individual' },
  { id: 'brand', label: 'Brand' },
  { id: 'agency', label: 'Agency' },
]

export type PlanLimit = 'pages' | 'prompts' | 'analysis' | 'credits'

export const PLAN_LIMITS: readonly { key: PlanLimit; label: string }[] = [
  { key: 'pages', label: 'Pages analysed' },
  { key: 'prompts', label: 'Prompts tracked' },
  { key: 'analysis', label: 'Analysis' },
  { key: 'credits', label: 'Credits a month' },
]

/** The comparison table's columns, by plan id; false reads as "not included". */
export const LIMITS_BY_PLAN: Readonly<
  Record<string, Record<PlanLimit, string | false> | undefined>
> = {
  free: { pages: '1', prompts: false, analysis: false, credits: false },
  basic: { pages: '5', prompts: '10', analysis: 'Every two weeks', credits: '500' },
  plus: { pages: '25', prompts: '20', analysis: 'Weekly', credits: '3,000' },
  max: { pages: 'Up to 1,000', prompts: '50', analysis: 'Daily', credits: '50,000' },
}

/** How much the struck-through price is reduced by, as a whole percentage. */
export function planSaving(
  plan: Pick<PlanConfig, 'price' | 'listPrice' | 'currency'>,
): number | null {
  if (!planListPriceLabel(plan) || !plan.price || !plan.listPrice) return null
  return Math.round((1 - plan.price / plan.listPrice) * 100)
}

/** The plan to lead with: the popular one once it is on sale, until then the first that is. */
export function leadPlanId(plans: readonly PlanConfig[]): string | undefined {
  const onSale = plans.filter(plan => planAction(plan).href)
  return (onSale.find(plan => plan.popular) ?? onSale[0])?.id
}

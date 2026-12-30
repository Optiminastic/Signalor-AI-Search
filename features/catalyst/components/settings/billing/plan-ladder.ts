import type { PlanOption } from '@/lib/api/plans'

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const CADENCE_WORDS: Record<string, string> = {
  biweekly: 'Analysis every two weeks',
  weekly: 'Weekly analysis',
  daily: 'Daily analysis',
}

const plural = (count: number, one: string, many: string): string =>
  `${count.toLocaleString('en-IN')} ${count === 1 ? one : many}`

/** "Free", "Contact sales" or the monthly price in rupees, e.g. "₹2,50,000". */
export function priceText(plan: PlanOption): string {
  if (plan.contactSales || plan.priceInr === null) return 'Contact sales'
  if (plan.isFree) return 'Free'
  return rupees.format(plan.priceInr)
}

/** The struck-through price, only when it is higher than the real one. */
export function listPriceText(plan: PlanOption): string | null {
  if (plan.listPriceInr === null || plan.priceInr === null) return null
  return plan.listPriceInr > plan.priceInr ? rupees.format(plan.listPriceInr) : null
}

/** What the plan includes, in plain words. A limit the catalogue does not state is left out, never guessed. */
export function planFacts(plan: PlanOption): string[] {
  const facts: (string | null)[] = [
    plan.brands === null ? null : plural(plan.brands, 'brand', 'brands'),
    plan.pages === null ? null : plural(plan.pages, 'page', 'pages'),
    plan.prompts === null ? null : plural(plan.prompts, 'prompt', 'prompts'),
    plan.cadence === null ? null : (CADENCE_WORDS[plan.cadence] ?? null),
    plan.credits === null ? null : `${plan.credits.toLocaleString('en-IN')} credits a month`,
    plan.freeArticles > 0 ? plural(plan.freeArticles, 'free article', 'free articles') : null,
  ]
  return facts.filter((fact): fact is string => fact !== null)
}

/*
 * Wording for the free trial: plan cards, the billing page and the cancel prompt.
 * Pure functions so the promises we make to customers are tested, not eyeballed.
 * The backend decides who gets a trial; these only describe it.
 */

interface LifecycleSubscription {
  status: string
  cancel_at_period_end?: boolean
}

export function trialCtaLabel(trialDays: number): string {
  return `Start ${trialDays}-day free trial`
}

/** Shown under the plan button. `price` is the already formatted amount, e.g. "£79.99". */
export function trialNote(trialDays: number, price: string): string {
  return `No charge for ${trialDays} days. Then ${price}/month unless you cancel.`
}

/** Replaces the "Renews on" line on the billing card, or null to keep the default. */
export function billingStatusLine(
  sub: LifecycleSubscription,
  endDate: string | null,
): string | null {
  if (!endDate) return null
  const trialing = sub.status === 'trialing'
  if (trialing && sub.cancel_at_period_end) {
    return `Trial cancelled. You will not be charged. Access ends on ${endDate}.`
  }
  if (trialing) {
    return `Free trial ends on ${endDate}. You are charged then unless you cancel.`
  }
  if (sub.cancel_at_period_end) return `Cancelled. Access ends on ${endDate}.`
  return null
}

export function billingStatusBadge(sub: LifecycleSubscription): string {
  if (sub.cancel_at_period_end) return 'cancelling'
  if (sub.status === 'trialing') return 'free trial'
  return sub.status.replace('_', ' ')
}

export function cancelPrompt(sub: LifecycleSubscription, endDate: string | null): string {
  const until = endDate ?? 'the end of this period'
  if (sub.status === 'trialing') {
    return `Cancel your free trial? You keep full access until ${until} and you will not be charged.`
  }
  return `Cancel your plan? You keep access until ${until} and it will not renew.`
}

import type { Invoice, Subscription } from '@/lib/api/payments'
import { formatDate, formatMoney } from '@/lib/format'

import { inDays } from './settings-dates'
import type { ChipTone } from './StatusChip'

export interface PlanStatus {
  text: string
  tone: ChipTone
}

const STATUSES: Record<string, PlanStatus> = {
  active: { text: 'Active', tone: 'good' },
  trialing: { text: 'Free trial', tone: 'good' },
  past_due: { text: 'Payment failed', tone: 'bad' },
}

export function planStatus(sub: Subscription): PlanStatus {
  if (sub.is_active && sub.is_free_grant) return { text: 'Free access', tone: 'good' }
  if (sub.is_active && sub.cancel_at_period_end) return { text: 'Cancelled', tone: 'warn' }
  return STATUSES[sub.status] ?? { text: 'No plan', tone: 'plain' }
}

const PAID = new Set(['succeeded', 'paid', 'success', 'complete', 'completed'])
export const isPaid = (invoice: Invoice): boolean => PAID.has(invoice.status ?? '')

/** The latest payment that went through, with its amount. */
export function lastPayment(invoices: Invoice[] | undefined): Invoice | undefined {
  return invoices?.find(i => isPaid(i) && i.amount !== null && Boolean(i.currency))
}

export function invoiceAmount(invoice: Invoice): string {
  if (invoice.amount === null || !invoice.currency) return 'Not available'
  return formatMoney(invoice.amount, invoice.currency.toUpperCase())
}

/** The price actually charged when there was a payment, else the plan's list price. */
export function planPrice(sub: Subscription, invoices: Invoice[] | undefined): string {
  const paid = lastPayment(invoices)
  if (sub.is_free_grant) return 'Free'
  if (paid) return `${invoiceAmount(paid)} / month`
  return sub.limits.price_gbp > 0 ? `${formatMoney(sub.limits.price_gbp, 'GBP')} / month` : 'Free'
}

export interface NextDate {
  label: string
  value: string
}

/** What happens next on the plan, and when. */
export function nextDate(sub: Subscription, now: Date = new Date()): NextDate {
  const end = sub.trial_ends_at ?? sub.current_period_end
  if (!sub.is_active || !end) return { label: 'Next payment', value: 'None' }
  const when = `${formatDate(end)}, ${inDays(end, now)}`
  if (sub.is_free_grant) return { label: 'Free access ends', value: when }
  if (sub.cancel_at_period_end) return { label: 'Access ends', value: when }
  return { label: sub.status === 'trialing' ? 'First payment' : 'Next payment', value: when }
}

import type { Invoice } from '@/lib/api/payments'
import { formatMoney } from '@/lib/format'

import { isPaid } from '../shared/plan-words'
import { countOf } from '../shared/settings-dates'

/** "3 payments, ₹44,997 in total". Different currencies are never added together. */
export function invoiceSummary(invoices: Invoice[]): string {
  const totals = new Map<string, number>()
  const paid = invoices.filter(isPaid)
  paid.forEach(i => {
    const currency = i.currency?.toUpperCase()
    if (i.amount !== null && currency) {
      totals.set(currency, (totals.get(currency) ?? 0) + i.amount)
    }
  })
  if (paid.length === 0) return 'No payments yet'
  const sums = [...totals].map(([currency, sum]) => formatMoney(sum, currency))
  const count = countOf(paid.length, 'payment')
  return sums.length > 0 ? `${count}, ${sums.join(' + ')} in total` : count
}

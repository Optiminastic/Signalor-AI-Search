import type { ReactNode } from 'react'

import { fmtMoneyList } from '@/features/admin/lib/format'

/** Money in the vendor's own currency; '–' when there is no figure. */
export function money(amount: number | null, currency: string): string {
  return amount === null ? '–' : fmtMoneyList([{ amount, currency }])
}

export function range(min: number | null, max: number | null, currency: string): string {
  if (min === null || max === null) return '–'
  return min === max ? money(min, currency) : `${money(min, currency)} – ${money(max, currency)}`
}

/** Whole units, for headline figures where cents only add width ("$94 – $442"). */
export function rangeShort(min: number | null, max: number | null, currency: string): string {
  if (min === null || max === null) return '–'
  const f = (n: number): string => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(n)
    } catch {
      return `${Math.round(n)} ${currency}`
    }
  }
  return min === max ? f(min) : `${f(min)} – ${f(max)}`
}

export function windowLabel(days: number): string {
  return days === 365 ? '1 year' : `${days} days`
}

export function MarginCell({
  amount,
  pct,
  currency,
}: {
  amount: number | null
  pct: number | null
  currency: string
}): ReactNode {
  if (amount === null) return <span className="text-ink-3">–</span>
  return (
    <span className="flex flex-col items-end leading-tight">
      <span className={amount < 0 ? 'text-danger font-semibold' : 'font-semibold'}>
        {money(amount, currency)}
      </span>
      {pct !== null ? <span className="text-ink-3 text-[11px]">{pct}%</span> : null}
    </span>
  )
}

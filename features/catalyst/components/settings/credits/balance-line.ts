import type { CreditEntry } from '@/lib/api/credits'

import { niceMax } from '../usage/daily-answers'

export interface BalanceLine {
  /** Steps in a 0-100 by 0-100 box, left to right, top is 0. */
  path: string
  max: number
  /** Where the line ends now, from the top, in percent. */
  endY: number
  labels: { x: number; date: string }[]
}

/** The balance over time: flat between changes, a step at each one, ending now. */
export function balanceLine(history: CreditEntry[], now: Date = new Date()): BalanceLine | null {
  const entries = [...history].reverse()
  const first = entries[0]
  if (!first) return null
  const start = Date.parse(first.created_at)
  const span = Math.max(1, now.getTime() - start)
  const max = niceMax(Math.max(...entries.map(e => e.balance_after)))
  const x = (iso: string): number => ((Date.parse(iso) - start) / span) * 100
  const y = (balance: number): number => 100 - (Math.max(0, balance) / max) * 100
  const steps = entries.map((e, i) =>
    i === 0 ? `M0 ${y(e.balance_after)}` : `H${x(e.created_at)}V${y(e.balance_after)}`,
  )
  const last = entries[entries.length - 1] as CreditEntry
  const at = (share: number): string => new Date(start + span * share).toISOString()
  return {
    path: `${steps.join('')}H100`,
    max,
    endY: y(last.balance_after),
    labels: [0, 1 / 3, 2 / 3, 1].map(share => ({ x: share * 100, date: at(share) })),
  }
}

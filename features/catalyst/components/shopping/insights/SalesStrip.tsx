import type { ReactNode } from 'react'

import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { count, money } from '@/features/catalyst/components/shopping/insights/sales-format'
import { StatCell } from '@/features/catalyst/components/StatCell'
import type { Sales } from '@/lib/api/signals'

const CHIP = 'rounded px-1.5 py-px text-[11px] font-medium'

/** Verified when the store's server reported every order; otherwise how many were. */
function revenueLabel(t: Sales['totals']): JSX.Element {
  if (t.orders > 0 && t.verified_orders === t.orders) {
    return (
      <span className={`${CHIP} bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]`}>
        verified
      </span>
    )
  }
  const some = t.verified_orders > 0 ? `${t.verified_orders} of ${t.orders} verified` : 'reported'
  return <span className={`${CHIP} bg-[var(--cat-hover)] text-[var(--cat-ink-2)]`}>{some}</span>
}

interface Cell {
  label: string
  help: string
  value: string
  footer: ReactNode
}

function cells(s: Sales): Cell[] {
  const t = s.totals
  return [
    {
      label: 'Visits',
      help: 'Visits to your site recorded by the Signalor tracker in this period.',
      value: count(t.visits),
      footer: `last ${s.days} days`,
    },
    {
      label: 'Add to cart',
      help: 'Visits where something was added to the cart.',
      value: count(t.carts),
      footer: 'from your store',
    },
    {
      label: 'Checkouts',
      help: 'Checkouts started during those visits.',
      value: count(t.checkouts),
      footer: 'started',
    },
    {
      label: 'Orders',
      help: 'Purchases. A reloaded thank-you page counts once when the store sends an order id.',
      value: count(t.orders),
      footer: t.conversion_rate === null ? 'no visits yet' : `${t.conversion_rate}% of visits`,
    },
    {
      label: 'Revenue',
      help: `Order value in ${s.currency}, Verified when your store's server reported the order; otherwise reported by the visitor's browser. Orders in other currencies are counted but not added.`,
      value: money(t.revenue, s.currency),
      footer: revenueLabel(t),
    },
  ]
}

/** One card, five cells: visits through to revenue. */
export function SalesStrip({ sales }: { sales: Sales }): JSX.Element {
  return (
    <section
      aria-label="Sales totals"
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-3 sm:divide-x xl:grid-cols-5`}
    >
      {cells(sales).map(c => (
        <StatCell key={c.label} {...c} />
      ))}
    </section>
  )
}

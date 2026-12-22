import Link from 'next/link'

import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { count, money } from '@/features/catalyst/components/shopping/insights/sales-format'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Sales } from '@/lib/api/signals'

type TopAction = Sales['top_actions'][number]

function ActionLine({
  action,
  rank,
  currency,
}: {
  action: TopAction
  rank: number
  currency: string
}): JSX.Element {
  return (
    <li className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
      <span className="w-4 shrink-0 text-[12px] text-[var(--cat-ink-3)] tabular-nums">{rank}</span>
      <span
        className="min-w-0 flex-1 truncate text-[13px] font-medium text-[var(--cat-ink)]"
        title={action.title}
      >
        {action.title}
      </span>
      <span className="shrink-0 text-right text-[12.5px] tabular-nums">
        <span className="font-semibold text-[var(--cat-ink)]">
          {money(action.revenue, currency)}
        </span>
        <span className="ml-1.5 text-[var(--cat-ink-3)]">{count(action.orders)} orders</span>
      </span>
    </li>
  )
}

/** The Signalor actions whose visitors spent the most. */
export function TopActionsCard({ sales }: { sales: Sales }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <section
      aria-label="Actions that earned sales"
      className={`${PLAN_CARD} flex flex-col gap-3 p-4`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">
            Actions that earned sales
          </h3>
          <p className="text-[12px] text-[var(--cat-ink-3)]">Backlinks whose visitors bought</p>
        </div>
        <Link
          href={`${brandPath('visibility')}?tab=outcomes`}
          className="text-[12px] font-medium text-[var(--cat-ink)] hover:underline"
        >
          All actions
        </Link>
      </div>
      {sales.top_actions.length === 0 ? (
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">
          No orders through a Signalor action yet.
        </p>
      ) : (
        <ol className="flex flex-col divide-y divide-[var(--cat-card-border)]">
          {sales.top_actions.map((a, i) => (
            <ActionLine key={a.action_id} action={a} rank={i + 1} currency={sales.currency} />
          ))}
        </ol>
      )}
    </section>
  )
}

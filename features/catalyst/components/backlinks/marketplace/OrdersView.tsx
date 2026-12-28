'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'
import { useCancelOrder } from '@/hooks/useMarketplace'
import type { MarketplaceOrder } from '@/lib/api/marketplace'
import { ArrowUpRight } from '@/lib/icons'

import { formatCredits } from './marketplace-format'

const TONE: Record<string, string> = {
  delivered: GREEN,
  queued: YELLOW,
  in_progress: YELLOW,
  rejected: NEG,
  cancelled: 'var(--cat-ink-3)',
  refunded: 'var(--cat-ink-3)',
}

interface OrdersViewProps {
  slug: string | undefined
  orders: MarketplaceOrder[] | undefined
  isLoading: boolean
  isError: boolean
}

function Outcome({ order }: { order: MarketplaceOrder }): JSX.Element | null {
  if (order.proof_url)
    return (
      <a
        href={order.proof_url}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--cat-ink)] hover:underline"
      >
        View live article <ArrowUpRight size={12} aria-hidden />
      </a>
    )
  if (order.credits_returned)
    return (
      <span className="text-[12px] text-[var(--cat-ink-3)]">
        {formatCredits(order.credits)} returned{order.problem ? ` · ${order.problem}` : ''}
      </span>
    )
  return null
}

function OrderRow({
  order,
  slug,
}: {
  order: MarketplaceOrder
  slug: string | undefined
}): JSX.Element {
  const cancel = useCancelOrder(slug)
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-[var(--cat-border)] py-3 last:border-0">
      <SiteFavicon domain={order.domain} size={18} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-[var(--cat-ink)]">
          {order.domain}
        </span>
        <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">
          “{order.anchor_text}” → {order.target_url}
        </span>
      </span>
      <Outcome order={order} />
      <span className="text-[12.5px] text-[var(--cat-ink-2)] tabular-nums">
        {formatCredits(order.credits)}
      </span>
      <span className="text-[12px] font-semibold" style={{ color: TONE[order.status] }}>
        {order.status_label}
      </span>
      {order.can_cancel && (
        <button
          type="button"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate(order.id)}
          className="text-[12px] font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)] disabled:opacity-50"
        >
          {cancel.isPending ? 'Cancelling…' : 'Cancel'}
        </button>
      )}
    </li>
  )
}

/** The brand's orders, newest first, with the live link once delivered. */
export function OrdersView({ slug, orders, isLoading, isError }: OrdersViewProps): JSX.Element {
  return (
    <DataState
      isLoading={isLoading}
      skeleton={<SkeletonTable rows={5} columns={['w-20', 'w-16', 'w-16']} row="h-14" logo />}
      isError={isError}
      isEmpty={!orders || orders.length === 0}
      emptyTitle="No orders yet"
      emptyHint="Buy a placement from Browse. It appears here until the article is live."
    >
      <ul>
        {(orders ?? []).map(o => (
          <OrderRow key={o.id} order={o} slug={slug} />
        ))}
      </ul>
    </DataState>
  )
}

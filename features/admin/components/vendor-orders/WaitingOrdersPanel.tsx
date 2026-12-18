import type { ReactNode } from 'react'

import { Card, CardHead, Empty, Pill, TableCard, td, th, tr } from '@/features/admin/components/ui'
import { api } from '@/features/admin/lib/api'
import { fmtRelative } from '@/features/admin/lib/format'
import type { WaitingOrder } from '@/features/admin/lib/types'

import { OrderActions } from './OrderActions'

function OrderRow({ slug, o }: { slug: string; o: WaitingOrder }): ReactNode {
  return (
    <tr className={tr}>
      <td className={td}>
        <div className="font-medium">
          #{o.id} · {o.domain}
        </div>
        <div className="text-ink-3 text-[12px]">{fmtRelative(o.created_at)}</div>
      </td>
      <td className={`${td} max-w-[320px]`}>
        <div className="truncate" title={o.target_url}>
          {o.target_url}
        </div>
        <div className="text-ink-3 truncate text-[12px]" title={o.anchor_text}>
          “{o.anchor_text}”
        </div>
      </td>
      <td className={td}>
        {o.state === 'unclear' ? (
          <div className="max-w-[260px] space-y-1">
            <Pill tone="bad">Check with vendor</Pill>
            <p className="text-ink-3 text-[12px]">{o.problem}</p>
          </div>
        ) : (
          <Pill tone="warn">Waiting for you</Pill>
        )}
      </td>
      <td className={`${td} text-right`}>
        <OrderActions slug={slug} order={o} />
      </td>
    </tr>
  )
}

/** An API vendor's paid orders that staff haven't sent yet. Nothing goes out without a click. */
export async function WaitingOrdersPanel({ slug }: { slug: string }): Promise<ReactNode> {
  const { orders } = await api<{ orders: WaitingOrder[] }>(
    `/backlinks/vendors/${encodeURIComponent(slug)}/orders/`,
  )
  return (
    <Card>
      <CardHead title="Orders waiting to send" />
      <p className="text-ink-3 px-4 pb-3 text-[12.5px]">
        Customer orders stop here. Check each one, then send it through the vendor&apos;s API. Each
        order is sent once.
      </p>
      {orders.length === 0 ? (
        <Empty>No orders waiting.</Empty>
      ) : (
        <TableCard minWidth="min-w-[760px]">
          <thead>
            <tr>
              <th className={th}>Order</th>
              <th className={th}>Link to</th>
              <th className={th}>Status</th>
              <th className={`${th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <OrderRow key={o.id} slug={slug} o={o} />
            ))}
          </tbody>
        </TableCard>
      )}
    </Card>
  )
}

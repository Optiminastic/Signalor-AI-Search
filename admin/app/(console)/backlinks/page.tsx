import { ArrowUpRight, Plus } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { money, windowLabel, range } from '@/components/backlinks'
import { Card, CardHead, Empty, Notice, PageHeader, Pill, Stat, StatStrip, TableCard, td, tdNum, th, thNum, tr } from '@/components/ui'
import { pickWindow, WindowTabs } from '@/components/WindowTabs'
import { api } from '@/lib/api'
import { fmtDate, fmtGbp, fmtRelative, userHref } from '@/lib/format'
import type { BacklinkOrderRow, BacklinkOverview, BacklinkVendor } from '@/lib/types'

export const metadata = { title: 'Backlinks' }

const WINDOWS = [30, 90, 365]

type Search = Record<string, string | undefined>
type Tone = 'good' | 'warn' | 'bad' | 'neutral' | 'brand'

const ORDER_TONE: Record<string, Tone> = {
  delivered: 'good',
  queued: 'warn',
  in_progress: 'warn',
  pending_payment: 'neutral',
  rejected: 'bad',
}

function VendorRow({ v }: { v: BacklinkVendor }): ReactNode {
  return (
    <tr className={tr}>
      <td className={`${td} max-w-[240px]`}>
        <div className="flex items-center gap-1.5">
          <Link href={`/backlinks/${encodeURIComponent(v.slug)}`} className="truncate font-medium text-ink hover:underline">{v.name}</Link>
          {!v.enabled ? <Pill tone="neutral">{v.integrated ? 'Off' : 'Off · not sold'}</Pill> : null}
        </div>
        <div className="truncate text-[12px] text-ink-3">
          {v.catalog_refreshed_at ? `Catalog updated ${fmtRelative(v.catalog_refreshed_at)}` : 'No catalog loaded yet'}
        </div>
      </td>
      <td className={tdNum}>
        <Link href={`/backlinks/${encodeURIComponent(v.slug)}`} className="hover:underline">{v.domains.toLocaleString('en-US')}</Link>
      </td>
      <td className={`${tdNum} hidden md:table-cell`}>{range(v.wholesale_min, v.wholesale_max, v.currency)}</td>
      <td className={`${tdNum} hidden lg:table-cell`}>{range(v.retail_min, v.retail_max, v.currency)}</td>
      <td className={tdNum}>
        {v.paid_orders}
        {v.open_orders ? <span className="ml-1 text-[12px] text-ink-3">({v.open_orders} open)</span> : null}
      </td>
      <td className={tdNum}>{fmtGbp(v.spend_gbp)}</td>
      <td className={`${tdNum} hidden md:table-cell`}>{fmtGbp(v.revenue_gbp)}</td>
      <td className={tdNum}>
        <span className="flex flex-col items-end leading-tight">
          <span className="font-semibold">{fmtGbp(v.margin_gbp)}</span>
          {v.margin_pct !== null ? <span className="text-[11px] text-ink-3">{v.margin_pct}%</span> : null}
        </span>
      </td>
    </tr>
  )
}

function OrderRow({ o }: { o: BacklinkOrderRow }): ReactNode {
  return (
    <tr className={tr}>
      <td className={`${td} whitespace-nowrap text-ink-2`}>{fmtDate(o.created_at)}</td>
      <td className={`${td} max-w-[240px]`}>
        <Link href={userHref(o.email)} className="block truncate font-medium text-ink hover:underline">{o.email}</Link>
      </td>
      <td className={`${td} max-w-[240px]`}>
        <div className="truncate text-ink">{o.domain}</div>
        <Link href={`/backlinks/${encodeURIComponent(o.vendor_slug)}`} className="block truncate text-[12px] text-ink-3 hover:text-ink hover:underline">{o.vendor}</Link>
      </td>
      <td className={td}>
        <span className="flex flex-wrap items-center gap-1.5">
          <Pill tone={ORDER_TONE[o.status] ?? 'neutral'}>{o.status_label}</Pill>
          {o.stuck ? <Pill tone="bad">Overdue</Pill> : null}
        </span>
        {o.error ? <div className="mt-0.5 max-w-[220px] truncate text-[11px] text-danger" title={o.error}>{o.error}</div> : null}
      </td>
      <td className={tdNum}>{money(o.price, o.currency)}</td>
      <td className={`${tdNum} hidden md:table-cell text-ink-2`}>{money(o.est_cost, o.currency)}</td>
      <td className={`${td} text-right`}>
        {o.proof_url ? (
          <a href={o.proof_url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-0.5 text-[12px] font-medium text-ink-2 hover:text-ink">
            Proof<ArrowUpRight size={12} strokeWidth={1.8} aria-hidden="true" />
          </a>
        ) : (
          <span className="text-[12px] text-ink-3">–</span>
        )}
      </td>
    </tr>
  )
}

function OrdersTable({ orders }: { orders: BacklinkOrderRow[] }): ReactNode {
  return (
    <TableCard minWidth="min-w-[720px]" flush>
      <thead>
        <tr>
          <th className={th}>Ordered</th>
          <th className={th}>Customer</th>
          <th className={th}>Domain</th>
          <th className={th}>Status</th>
          <th className={thNum}>Paid</th>
          <th className={`${thNum} hidden md:table-cell`}>Est. cost</th>
          <th className={`${th} text-right`}><span className="sr-only">Proof</span></th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <OrderRow key={o.id} o={o} />
        ))}
      </tbody>
    </TableCard>
  )
}

export default async function BacklinksPage({ searchParams }: { searchParams: Promise<Search> }): Promise<ReactNode> {
  const days = pickWindow((await searchParams).days, WINDOWS, 90)
  const data = await api<BacklinkOverview>('/backlinks/', { query: { days } })
  const t = data.totals

  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Backlinks"
        sub="The backlink vendors we resell, what each costs us and what customers pay, and every order placed. Open a vendor to see its domains."
        actions={
          <>
            <WindowTabs basePath="/backlinks" param="days" current={days} label="Time range" options={WINDOWS.map((d) => ({ value: d, label: d === 365 ? '1y' : `${d}d` }))} />
            <Link href="/backlinks/new" className="btn btn-solid">
              <Plus size={14} strokeWidth={1.8} aria-hidden="true" />Add vendor
            </Link>
          </>
        }
      />

      {t.vendors === 0 ? (
        <Notice tone="info">No backlink vendors yet. FATJOE and BudgetLinks appear the first time a customer opens the backlink catalog, or add one with Add vendor.</Notice>
      ) : null}

      <StatStrip>
        <Stat label="Customers paid" value={fmtGbp(t.revenue_gbp)} sub={`${t.paid_orders} paid of ${t.orders} orders · last ${windowLabel(days)}`} />
        <Stat label="Paid to vendors" value={fmtGbp(t.spend_gbp)} sub="Estimated from current vendor prices" />
        <Stat label="Margin" value={fmtGbp(t.margin_gbp)} sub={t.margin_pct !== null ? `${t.margin_pct}% of what customers paid` : 'No paid orders in this range'} />
        <Stat
          label="Open orders"
          value={t.open_orders}
          sub={t.stuck_orders ? `${t.stuck_orders} overdue at the vendor` : 'None overdue'}
          href={t.stuck_orders ? '#overdue' : undefined}
        />
      </StatStrip>

      {t.unconverted ? (
        <Notice tone="info">{t.unconverted} paid {t.unconverted === 1 ? 'order is' : 'orders are'} in a currency with no conversion rate, so {t.unconverted === 1 ? 'it is' : 'they are'} left out of the £ totals.</Notice>
      ) : null}

      <Card className="!p-0">
        <div className="px-3 pt-3"><CardHead title="Vendors" action={`${t.vendors_enabled} of ${t.vendors} on · ${t.domains.toLocaleString('en-US')} domains`} /></div>
        {data.vendors.length === 0 ? (
          <div className="px-3 pb-3"><Empty>No vendors yet.</Empty></div>
        ) : (
          <TableCard minWidth="min-w-[640px] md:min-w-[860px] lg:min-w-[1000px]" flush>
            <thead>
              <tr>
                <th className={th}>Vendor</th>
                <th className={thNum}>Domains</th>
                <th className={`${thNum} hidden md:table-cell`}>Our cost</th>
                <th className={`${thNum} hidden lg:table-cell`}>Customer price</th>
                <th className={thNum}>Paid orders</th>
                <th className={thNum}>Paid to vendor</th>
                <th className={`${thNum} hidden md:table-cell`}>Customers paid</th>
                <th className={thNum}>Margin</th>
              </tr>
            </thead>
            <tbody>
              {data.vendors.map((v) => (
                <VendorRow key={v.slug} v={v} />
              ))}
            </tbody>
          </TableCard>
        )}
      </Card>

      {data.stuck.length ? (
        <Card className="!p-0" id="overdue">
          <div className="px-3 pt-3"><CardHead title="Overdue at the vendor" action={`${data.stuck_grace_days}+ days past delivery time`} /></div>
          <OrdersTable orders={data.stuck} />
        </Card>
      ) : null}

      <Card className="!p-0">
        <div className="px-3 pt-3"><CardHead title="Recent orders" action={`Last ${windowLabel(days)}`} /></div>
        {data.recent_orders.length === 0 ? (
          <div className="px-3 pb-3"><Empty>No orders in this range.</Empty></div>
        ) : (
          <OrdersTable orders={data.recent_orders} />
        )}
        <p className="px-4 pb-3 pt-2 text-[12px] text-ink-3">
          Est. cost is the domain&apos;s current vendor price; orders don&apos;t record what the vendor charged at the time.
        </p>
      </Card>
    </div>
  )
}

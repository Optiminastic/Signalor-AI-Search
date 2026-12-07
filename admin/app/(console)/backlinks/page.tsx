import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'

import { ExportLink } from '@/components/ExportLink'
import { FilterBar, type FilterSelect } from '@/components/FilterBar'
import { Pagination } from '@/components/Pagination'
import { Card, CardHead, Empty, Notice, PageHeader, Pill, Stat, StatStrip, TableCard, td, tdNum, th, thNum, tr } from '@/components/ui'
import { pickWindow, WindowTabs } from '@/components/WindowTabs'
import { api } from '@/lib/api'
import { fmtCompact, fmtDate, fmtGbp, fmtMoneyList, fmtRelative, userHref } from '@/lib/format'
import type { BacklinkDomain, BacklinkDomainList, BacklinkOrderRow, BacklinkOverview, BacklinkVendor } from '@/lib/types'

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

function money(amount: number | null, currency: string): string {
  return amount === null ? '–' : fmtMoneyList([{ amount, currency }])
}

function range(min: number | null, max: number | null, currency: string): string {
  if (min === null || max === null) return '–'
  return min === max ? money(min, currency) : `${money(min, currency)} – ${money(max, currency)}`
}

function windowLabel(days: number): string {
  return days === 365 ? '1 year' : `${days} days`
}

function MarginCell({ amount, pct, currency }: { amount: number | null; pct: number | null; currency: string }): ReactNode {
  if (amount === null) return <span className="text-ink-3">–</span>
  return (
    <span className="flex flex-col items-end leading-tight">
      <span className={amount < 0 ? 'font-semibold text-danger' : 'font-semibold'}>{money(amount, currency)}</span>
      {pct !== null ? <span className="text-[11px] text-ink-3">{pct}%</span> : null}
    </span>
  )
}

function VendorRow({ v }: { v: BacklinkVendor }): ReactNode {
  return (
    <tr className={tr}>
      <td className={`${td} max-w-[240px]`}>
        <div className="flex items-center gap-1.5">
          <Link href={`/backlinks?vendor=${encodeURIComponent(v.slug)}#domains`} className="truncate font-medium text-ink hover:underline">{v.name}</Link>
          {!v.enabled ? <Pill tone="neutral">Off</Pill> : null}
        </div>
        <div className="truncate text-[12px] text-ink-3">
          {v.catalog_refreshed_at ? `Catalog updated ${fmtRelative(v.catalog_refreshed_at)}` : 'No catalog loaded yet'}
        </div>
      </td>
      <td className={tdNum}>{v.domains.toLocaleString('en-US')}</td>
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

function DomainRow({ d }: { d: BacklinkDomain }): ReactNode {
  return (
    <tr className={tr}>
      <td className={`${td} max-w-[300px]`}>
        <div className="truncate font-medium text-ink" title={d.title || d.domain}>{d.domain}</div>
        <div className="flex items-center gap-1.5 truncate text-[12px] text-ink-3">
          <span className="truncate">{d.vendor} · {d.link_type_label}</span>
          {!d.do_follow ? <Pill tone="neutral">Nofollow</Pill> : null}
        </div>
      </td>
      <td className={tdNum}>{d.domain_authority ?? '–'}</td>
      <td className={`${tdNum} hidden md:table-cell`}>{fmtCompact(d.monthly_traffic)}</td>
      <td className={tdNum}>{money(d.wholesale, d.currency)}</td>
      <td className={tdNum}>{money(d.retail, d.currency)}</td>
      <td className={tdNum}><MarginCell amount={d.margin} pct={d.margin_pct} currency={d.currency} /></td>
      <td className={`${tdNum} hidden lg:table-cell`}>{d.lead_time_days}d</td>
      <td className={`${tdNum} hidden md:table-cell`}>{d.orders || <span className="text-ink-3">0</span>}</td>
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
        <div className="truncate text-[12px] text-ink-3">{o.vendor}</div>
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
  const params = await searchParams
  const days = pickWindow(params.days, WINDOWS, 90)
  const [data, domains] = await Promise.all([
    api<BacklinkOverview>('/backlinks/', { query: { days } }),
    api<BacklinkDomainList>('/backlinks/domains/', {
      query: { vendor: params.vendor, q: params.q, link_type: params.link_type, sort: params.sort, order: params.order, page: params.page, page_size: 25 },
    }),
  ])
  const t = data.totals
  const filters: FilterSelect[] = [
    { name: 'vendor', label: 'All vendors', options: domains.vendors.map((v) => ({ value: v.slug, label: v.name })) },
    { name: 'link_type', label: 'All link types', options: domains.link_types },
    {
      name: 'sort',
      label: 'Highest margin',
      options: [
        { value: 'wholesale', label: 'Highest cost' },
        { value: 'retail', label: 'Highest price' },
        { value: 'da', label: 'Highest authority' },
        { value: 'traffic', label: 'Most traffic' },
        { value: 'orders', label: 'Most ordered' },
        { value: 'lead_time', label: 'Longest delivery' },
        { value: 'domain', label: 'Domain' },
      ],
    },
  ]
  const exportParams = { vendor: params.vendor, q: params.q, link_type: params.link_type, sort: params.sort, order: params.order }

  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Backlinks"
        sub="The backlink vendors we resell, what each domain costs us and what customers pay, and every order placed."
        actions={<WindowTabs basePath="/backlinks" param="days" current={days} label="Time range" options={WINDOWS.map((d) => ({ value: d, label: d === 365 ? '1y' : `${d}d` }))} />}
      />

      {t.vendors === 0 ? (
        <Notice tone="info">No backlink vendors yet. They are added the first time a customer opens the backlink catalog.</Notice>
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

      <section id="domains" className="scroll-mt-6 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold text-ink">Domains</h2>
            <p className="text-[13px] text-ink-2">Every domain each vendor sells, with our cost and the customer price.</p>
          </div>
          <ExportLink dataset="backlinks" params={exportParams} />
        </div>
        <Suspense>
          <FilterBar selects={filters} placeholder="Search domain" />
        </Suspense>
        {domains.results.length === 0 ? (
          <Empty>{t.domains ? 'No domains match these filters.' : 'No domains loaded yet.'}</Empty>
        ) : (
          <TableCard minWidth="min-w-[640px] md:min-w-[820px] lg:min-w-[920px]">
            <thead>
              <tr>
                <th className={th}>Domain</th>
                <th className={thNum}>DA</th>
                <th className={`${thNum} hidden md:table-cell`}>Traffic/mo</th>
                <th className={thNum}>Our cost</th>
                <th className={thNum}>Customer price</th>
                <th className={thNum}>Margin</th>
                <th className={`${thNum} hidden lg:table-cell`}>Delivery</th>
                <th className={`${thNum} hidden md:table-cell`}>Orders</th>
              </tr>
            </thead>
            <tbody>
              {domains.results.map((d) => (
                <DomainRow key={d.id} d={d} />
              ))}
            </tbody>
          </TableCard>
        )}
        <Pagination basePath="/backlinks" params={params} page={domains.page} pageSize={domains.page_size} count={domains.count} />
      </section>

    </div>
  )
}

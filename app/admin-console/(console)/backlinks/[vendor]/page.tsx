import { ArrowLeft, Pencil } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense, type ReactNode } from 'react'

import {
  MarginCell,
  money,
  range,
  rangeShort,
  windowLabel,
} from '@/features/admin/components/backlinks'
import { AddBacklinkDomain } from '@/features/admin/components/AddBacklinkDomain'
import { BacklinkMetricsButton } from '@/features/admin/components/BacklinkMetricsButton'
import { EditBacklinkDomain } from '@/features/admin/components/EditBacklinkDomain'
import { ExportLink } from '@/features/admin/components/ExportLink'
import { FilterBar, type FilterSelect } from '@/features/admin/components/FilterBar'
import { Pagination } from '@/features/admin/components/Pagination'
import {
  Card,
  Empty,
  Notice,
  PageHeader,
  Pill,
  Stat,
  StatStrip,
  TableCard,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { VendorSwitch } from '@/features/admin/components/vendor-orders/VendorSwitch'
import { WaitingOrdersPanel } from '@/features/admin/components/vendor-orders/WaitingOrdersPanel'
import { RequestsPanel } from '@/features/admin/components/vendor-requests/RequestsPanel'
import { pickWindow, WindowTabs } from '@/features/admin/components/WindowTabs'
import { api } from '@/features/admin/lib/api'
import { fmtCompact, fmtGbp, fmtRelative } from '@/features/admin/lib/format'
import type {
  BacklinkDomain,
  BacklinkDomainList,
  BacklinkMetricsStatus,
  BacklinkOverview,
} from '@/features/admin/lib/types'

const WINDOWS = [30, 90, 365]

type Search = Record<string, string | undefined>
type Props = { params: Promise<{ vendor: string }>; searchParams: Promise<Search> }

export async function generateMetadata({ params }: Props): Promise<{ title: string }> {
  return { title: `Backlinks · ${decodeURIComponent((await params).vendor)}` }
}

const SORTS = [
  { value: 'ai_citations', label: 'Most cited by AI' },
  { value: 'referring_domains', label: 'Most referring domains' },
  { value: 'value', label: 'Best value (cost per DA)' },
  { value: 'da', label: 'Highest DA' },
  { value: 'dr', label: 'Highest DR' },
  { value: 'wholesale', label: 'Highest cost' },
  { value: 'retail', label: 'Highest price' },
  { value: 'traffic', label: 'Most organic traffic' },
  { value: 'orders', label: 'Most ordered' },
  { value: 'lead_time', label: 'Longest delivery' },
  { value: 'domain', label: 'Domain' },
]

const FILTER_KEYS = ['q', 'rel', 'domain_type', 'niche', 'country', 'sort', 'order'] as const

function filterQuery(query: Search): Search {
  return Object.fromEntries(FILTER_KEYS.map(k => [k, query[k]]))
}

/** This page's URL with ``edit`` set (or removed), keeping filters and paging. */
function withEdit(base: string, query: Search, edit?: number): string {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) if (v && k !== 'edit') qs.set(k, v)
  if (edit !== undefined) qs.set('edit', String(edit))
  const s = qs.toString()
  return s ? `${base}?${s}` : base
}

function DomainRow({
  d,
  editHref,
  editing,
}: {
  d: BacklinkDomain
  editHref: string
  editing: boolean
}): ReactNode {
  const meta = [
    d.domain_type_label,
    d.country,
    d.spam_score !== null ? `Spam ${d.spam_score}` : null,
    ...d.niche_tags.slice(0, 3),
  ]
    .filter(Boolean)
    .join(' · ')
  const st = d.strength
  return (
    <tr className={tr}>
      <td className={`${td} max-w-[280px]`}>
        <div className="text-ink truncate font-medium" title={d.title || d.domain}>
          {d.domain}
        </div>
        <div className="text-ink-3 flex items-center gap-1.5 truncate text-[12px]">
          <span className="truncate" title={meta}>
            {meta}
          </span>
          {d.link_rel !== 'follow' ? <Pill tone="neutral">{d.link_rel_label}</Pill> : null}
        </div>
      </td>
      <td className={tdNum}>
        <span className="flex flex-col items-end leading-tight">
          <span className="font-semibold">{d.domain_authority ?? '–'}</span>
          <span className="text-ink-3 text-[11px]">DR {d.domain_rank ?? '–'}</span>
        </span>
      </td>
      <td className={tdNum}>
        {st ? (
          <span
            className="flex flex-col items-end leading-tight"
            title={`DataForSEO, checked ${fmtRelative(st.fetched_at)}`}
          >
            <span className={st.stale ? 'text-ink-3 font-semibold' : 'font-semibold'}>
              {fmtCompact(st.referring_domains)}
            </span>
            <span className="text-ink-3 text-[11px]">
              {fmtCompact(st.backlinks)} links · rank {st.rank}
            </span>
          </span>
        ) : (
          <span className="text-ink-3 text-[12px]">Not checked</span>
        )}
      </td>
      <td className={tdNum}>
        {d.ai_citations ? (
          <span className="font-semibold">{d.ai_citations.toLocaleString('en-US')}</span>
        ) : (
          <span className="text-ink-3">0</span>
        )}
      </td>
      <td className={`${tdNum} hidden xl:table-cell`}>{fmtCompact(d.monthly_traffic)}</td>
      <td className={tdNum}>
        <span className="flex flex-col items-end leading-tight">
          <span>{money(d.wholesale, d.currency)}</span>
          {d.cost_per_da !== null ? (
            <span className="text-ink-3 text-[11px]">{money(d.cost_per_da, d.currency)}/DA</span>
          ) : null}
        </span>
      </td>
      <td className={`${tdNum} hidden md:table-cell`}>
        {d.retail === null ? (
          <span className="text-ink-3 text-[12px]">Not priced</span>
        ) : (
          money(d.retail, d.currency)
        )}
      </td>
      <td className={tdNum}>
        <MarginCell amount={d.margin} pct={d.margin_pct} currency={d.currency} />
      </td>
      <td className={`${tdNum} hidden xl:table-cell`}>{d.lead_time_days}d</td>
      <td className={`${tdNum} hidden lg:table-cell`}>
        {d.orders || <span className="text-ink-3">0</span>}
      </td>
      <td className={`${td} w-px pl-0 text-right`}>
        <Link
          href={editHref}
          scroll={false}
          aria-current={editing ? 'true' : undefined}
          aria-label={`Edit ${d.domain}`}
          title="Edit"
          className={`hover:bg-mist hover:text-ink inline-flex size-8 items-center justify-center rounded-full ${editing ? 'bg-mist text-ink' : 'text-ink-2'}`}
        >
          <Pencil size={14} strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </td>
    </tr>
  )
}

function StrengthPanel({ slug, m }: { slug: string; m: BacklinkMetricsStatus }): ReactNode {
  const run = m.last_run
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h2 className="text-ink text-[15px] font-semibold">Backlink strength from DataForSEO</h2>
          <p className="text-ink-2 text-[13px]">
            {m.fresh.toLocaleString('en-US')} of {m.domains.toLocaleString('en-US')} unique domains
            checked in the last 7 days. Referring domains is how many other sites link to the
            domain, an independent check on the vendor&apos;s DA and DR.
          </p>
          {run ? (
            <p className="text-ink-3 text-[12px]">
              Last check {fmtRelative(run.finished_at)}
              {run.by && run.by !== 'scheduler' ? ` by ${run.by}` : ''}:{' '}
              {run.checked.toLocaleString('en-US')} domains, {run.api_calls} DataForSEO{' '}
              {run.api_calls === 1 ? 'call' : 'calls'}
              {run.remaining
                ? `, ${run.remaining.toLocaleString('en-US')} left for the next check`
                : ''}
              .{run.error ? <span className="text-danger"> {run.error}</span> : null}
            </p>
          ) : null}
          {m.stale > m.per_run ? (
            <p className="text-ink-3 text-[12px]">
              One check covers up to {m.per_run.toLocaleString('en-US')} domains; run it again for
              the rest.
            </p>
          ) : null}
        </div>
        {m.configured ? (
          <BacklinkMetricsButton vendor={slug} stale={m.stale} running={m.running} />
        ) : (
          <p className="text-ink-3 max-w-[280px] text-[12px]">
            DataForSEO credentials aren&apos;t set on this backend, so domains can&apos;t be checked
            here.
          </p>
        )}
      </div>
    </Card>
  )
}

export default async function BacklinkVendorPage({
  params,
  searchParams,
}: Props): Promise<ReactNode> {
  const slug = decodeURIComponent((await params).vendor)
  const query = await searchParams
  const days = pickWindow(query.days, WINDOWS, 90)
  const [data, domains] = await Promise.all([
    api<BacklinkOverview>('/backlinks/', { query: { days } }),
    api<BacklinkDomainList>('/backlinks/domains/', {
      query: { ...filterQuery(query), vendor: slug, page: query.page, page_size: 25 },
    }),
  ])
  const v = data.vendors.find(x => x.slug === slug)
  if (!v) notFound()

  const base = `/backlinks/${encodeURIComponent(slug)}`
  const filters: FilterSelect[] = [
    { name: 'rel', label: 'All link types', options: domains.link_rels },
    { name: 'domain_type', label: 'All domain types', options: domains.domain_types },
    { name: 'niche', label: 'All niches', options: domains.niches },
    { name: 'country', label: 'All countries', options: domains.countries },
    { name: 'sort', label: 'Highest margin', options: SORTS },
  ]
  const editing = domains.results.find(d => String(d.id) === query.edit)
  const filtered = Boolean(
    query.q || query.rel || query.domain_type || query.niche || query.country,
  )

  return (
    <div className="cat-rise space-y-5">
      <Link
        href={`/backlinks?days=${days}`}
        className="text-ink-2 hover:text-ink inline-flex items-center gap-1.5 text-[13px]"
      >
        <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
        All vendors
      </Link>
      <PageHeader
        title={v.name}
        sub={
          <span className="flex flex-wrap items-center gap-2">
            <VendorSwitch slug={slug} enabled={v.enabled} />
            <span>
              {v.domains.toLocaleString('en-US')} domains
              {' · '}
              {v.catalog_refreshed_at
                ? `catalog updated ${fmtRelative(v.catalog_refreshed_at)}`
                : 'no catalog loaded yet'}
            </span>
          </span>
        }
        actions={
          <WindowTabs
            basePath={base}
            param="days"
            current={days}
            label="Time range"
            options={WINDOWS.map(d => ({ value: d, label: d === 365 ? '1y' : `${d}d` }))}
          />
        }
      />

      <StatStrip>
        <Stat
          label="Our cost"
          value={rangeShort(v.wholesale_min, v.wholesale_max, v.currency)}
          sub={`Customer price ${range(v.retail_min, v.retail_max, v.currency)}`}
        />
        <Stat
          label="Paid orders"
          value={v.paid_orders}
          sub={`${v.orders} orders · ${v.open_orders} open · last ${windowLabel(days)}`}
        />
        <Stat
          label="Paid to vendor"
          value={fmtGbp(v.spend_gbp)}
          sub={`Customers paid ${fmtGbp(v.revenue_gbp)}`}
        />
        <Stat
          label="Margin"
          value={fmtGbp(v.margin_gbp)}
          sub={
            v.margin_pct !== null
              ? `${v.margin_pct}% of what customers paid`
              : 'No paid orders in this range'
          }
        />
      </StatStrip>

      <Notice tone="info">
        <span>
          Customer orders never go to {v.name} on their own: each one waits here for you.{' '}
          {v.integrated
            ? 'Send each order with Send to vendor below; it goes through their API once.'
            : 'Send them in a work request below; the vendor adds the live link.'}
        </span>
      </Notice>

      {v.unconverted ? (
        <Notice tone="info">
          {v.unconverted} paid {v.unconverted === 1 ? 'order is' : 'orders are'} in a currency with
          no conversion rate, so {v.unconverted === 1 ? 'it is' : 'they are'} left out of the £
          totals.
        </Notice>
      ) : null}

      <StrengthPanel slug={slug} m={domains.metrics} />

      {v.integrated ? <WaitingOrdersPanel slug={slug} /> : null}

      <RequestsPanel slug={slug} />

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-ink text-[17px] font-semibold">Domains</h2>
            <p className="text-ink-2 text-[13px]">
              Every domain {v.name} sells: its scores, how often AI answers cite it, our cost and
              the customer price.
            </p>
          </div>
          <ExportLink dataset="backlinks" params={{ ...filterQuery(query), vendor: slug }} />
        </div>
        <AddBacklinkDomain vendor={slug} vendorName={v.name} skuRequired={v.integrated} />
        <Suspense>
          <FilterBar selects={filters} placeholder="Search domain" />
        </Suspense>
        {editing ? (
          <EditBacklinkDomain
            key={editing.id}
            vendor={slug}
            vendorName={v.name}
            skuRequired={v.integrated}
            domain={editing}
            closeHref={withEdit(base, query)}
          />
        ) : null}
        {domains.results.length === 0 ? (
          <Empty>
            {filtered
              ? 'No domains match these filters.'
              : 'No domains loaded for this vendor yet.'}
          </Empty>
        ) : (
          <TableCard minWidth="min-w-[760px] md:min-w-[880px] lg:min-w-[960px] xl:min-w-[1120px]">
            <thead>
              <tr>
                <th className={th}>Domain</th>
                <th
                  className={thNum}
                  title="Vendor's Domain Authority (0–100), with Domain Rating (0–100) under it"
                >
                  DA / DR
                </th>
                <th className={thNum} title="DataForSEO: other sites linking to this domain">
                  Referring domains
                </th>
                <th
                  className={thNum}
                  title="Times AI answers cited this domain across every tracked prompt"
                >
                  Cited by AI
                </th>
                <th className={`${thNum} hidden xl:table-cell`}>Organic traffic</th>
                <th className={thNum}>Our cost</th>
                <th className={`${thNum} hidden md:table-cell`}>Customer price</th>
                <th className={thNum}>Margin</th>
                <th className={`${thNum} hidden xl:table-cell`}>Delivery</th>
                <th className={`${thNum} hidden lg:table-cell`}>Orders</th>
                <th className={th}>
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {domains.results.map(d => (
                <DomainRow
                  key={d.id}
                  d={d}
                  editing={d.id === editing?.id}
                  editHref={
                    d.id === editing?.id ? withEdit(base, query) : withEdit(base, query, d.id)
                  }
                />
              ))}
            </tbody>
          </TableCard>
        )}
        <Pagination
          basePath={base}
          params={query}
          page={domains.page}
          pageSize={domains.page_size}
          count={domains.count}
        />
      </section>
    </div>
  )
}

import Link from 'next/link'
import type { ReactNode } from 'react'

import { ExportLink } from '@/features/admin/components/ExportLink'

import { DailyBars } from '@/features/admin/components/DailyBars'
import {
  Card,
  CardHead,
  Empty,
  PageHeader,
  Pill,
  Stat,
  StatStrip,
  TableCard,
  statusTone,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { pickWindow, WindowTabs } from '@/features/admin/components/WindowTabs'
import { api } from '@/features/admin/lib/api'
import { fmtDate, fmtGbp, fmtRelative, titleCase, userHref } from '@/features/admin/lib/format'
import type { Revenue } from '@/features/admin/lib/types'

export const metadata = { title: 'Revenue' }

const WINDOWS = [6, 12, 24]

function monthName(key: string): string {
  return new Date(`${key}-01T00:00:00Z`).toLocaleDateString('en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export default async function RevenuePage({
  searchParams,
}: {
  searchParams: Promise<{ months?: string }>
}): Promise<ReactNode> {
  const months = pickWindow((await searchParams).months, WINDOWS, 12)
  const data = await api<Revenue>('/revenue/', { query: { months } })
  const current = data.months[data.months.length - 1]
  const previous = data.months[data.months.length - 2]
  const unconverted = data.months.reduce((n, m) => n + m.unconverted, 0)
  const newSubs = data.months.reduce((n, m) => n + m.new_subs, 0)
  const cancelled = data.months.reduce((n, m) => n + m.cancelled, 0)
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Revenue"
        sub="Money Dodo actually collected, converted to GBP at fixed rates. Internal accounts excluded."
        actions={
          <>
            <WindowTabs
              basePath="/revenue"
              param="months"
              current={months}
              label="Time range"
              options={WINDOWS.map(m => ({ value: m, label: `${m}m` }))}
            />
            <ExportLink dataset="payments" params={{ months }} label="Export payments" />
          </>
        }
      />
      <StatStrip>
        <Stat
          label="Collected, last 30 days"
          value={fmtGbp(data.collected_30d_gbp)}
          sub={`${fmtGbp(current?.revenue_gbp)} so far in ${current ? monthName(current.month) : 'this month'}`}
        />
        <Stat
          label="Estimated MRR"
          value={fmtGbp(data.active.estimated_mrr_gbp)}
          sub={`${data.active.count} active subscriptions · list prices`}
        />
        <Stat
          label="Last month"
          value={fmtGbp(previous?.revenue_gbp)}
          sub={
            previous ? `${previous.payments} payments in ${monthName(previous.month)}` : undefined
          }
        />
        <Stat
          label="Payment problems"
          value={data.payment_problems.length}
          sub="Past due or unpaid renewals"
          href="/users?flag=past_due"
        />
      </StatStrip>

      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHead
            title="Collected per month"
            action={unconverted ? `${unconverted} payment(s) in unconverted currencies` : 'GBP'}
          />
          <DailyBars
            data={data.months.map(m => ({ date: m.month, value: m.revenue_gbp }))}
            unit="gbp"
            xKind="month"
            label={`Revenue collected per month in GBP, last ${months} months`}
          />
          <p className="text-ink-3 mt-2 text-[12px]">
            {newSubs} new subscription{newSubs === 1 ? '' : 's'} and {cancelled} cancellation
            {cancelled === 1 ? '' : 's'} in this range.
          </p>
        </Card>
        <Card>
          <CardHead title="Active plans" action="Count · list price" />
          {data.active.by_plan.length === 0 ? (
            <Empty>No active subscriptions.</Empty>
          ) : (
            <ul className="divide-line-soft divide-y">
              {data.active.by_plan.map(p => (
                <li
                  key={p.plan}
                  className="flex items-center justify-between gap-3 py-2 text-[13px]"
                >
                  <span className="text-ink-2">{p.label}</span>
                  <span className="tabular-nums">
                    <span className="font-semibold">{p.count}</span>
                    <span className="text-ink-3 ml-2">× {fmtGbp(p.list_price_gbp)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {data.collected_30d_by_plan.length ? (
            <>
              <div className="text-ink-3 mt-3 mb-1 text-[11px] font-semibold tracking-wider uppercase">
                Collected, last 30 days
              </div>
              <ul className="space-y-1">
                {data.collected_30d_by_plan.map(p => (
                  <li key={p.plan} className="flex justify-between text-[13px]">
                    <span className="text-ink-2">{p.label}</span>
                    <span className="font-semibold tabular-nums">{fmtGbp(p.gbp)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead title="Payment problems" action="Oldest first" />
          </div>
          {data.payment_problems.length === 0 ? (
            <div className="px-3 pb-3">
              <Empty>No failed renewals.</Empty>
            </div>
          ) : (
            <TableCard minWidth="min-w-[480px]" flush>
              <thead>
                <tr>
                  <th className={th}>Customer</th>
                  <th className={th}>Status</th>
                  <th className={th}>Since</th>
                </tr>
              </thead>
              <tbody>
                {data.payment_problems.map(p => (
                  <tr key={p.email} className={tr}>
                    <td className={`${td} max-w-[260px]`}>
                      <Link
                        href={userHref(p.email)}
                        className="block truncate font-medium hover:underline"
                      >
                        {p.email}
                      </Link>
                      <div className="text-ink-3 text-[12px]">{p.plan_label}</div>
                    </td>
                    <td className={td}>
                      <Pill tone={statusTone(p.status)}>{titleCase(p.status)}</Pill>
                    </td>
                    <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtRelative(p.since)}</td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Card>
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead
              title="Renewing in the next 14 days"
              action={`${data.renewals_14d.length} subscription${data.renewals_14d.length === 1 ? '' : 's'}`}
            />
          </div>
          {data.renewals_14d.length === 0 ? (
            <div className="px-3 pb-3">
              <Empty>No renewals due in the next two weeks.</Empty>
            </div>
          ) : (
            <TableCard minWidth="min-w-[480px]" flush>
              <thead>
                <tr>
                  <th className={th}>Customer</th>
                  <th className={th}>Renews</th>
                  <th className={thNum}>List price</th>
                </tr>
              </thead>
              <tbody>
                {data.renewals_14d.map(r => (
                  <tr key={r.email} className={tr}>
                    <td className={`${td} max-w-[260px]`}>
                      <Link
                        href={userHref(r.email)}
                        className="block truncate font-medium hover:underline"
                      >
                        {r.email}
                      </Link>
                      <div className="text-ink-3 text-[12px]">{r.plan_label}</div>
                    </td>
                    <td className={`${td} whitespace-nowrap`}>{fmtDate(r.current_period_end)}</td>
                    <td className={tdNum}>{fmtGbp(r.list_price_gbp)}</td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Card>
      </div>
    </div>
  )
}

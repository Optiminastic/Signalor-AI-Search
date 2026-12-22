import Link from 'next/link'
import type { ReactNode } from 'react'

import { ExportLink } from '@/features/admin/components/ExportLink'

import { BarMeter } from '@/features/admin/components/BarMeter'
import { DailyBars } from '@/features/admin/components/DailyBars'
import {
  Card,
  CardHead,
  Empty,
  Notice,
  PageHeader,
  Stat,
  StatStrip,
  TableCard,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { pickWindow, WindowTabs } from '@/features/admin/components/WindowTabs'
import { api } from '@/features/admin/lib/api'
import { fmtGbp, fmtUsd, userHref } from '@/features/admin/lib/format'
import type { Costs } from '@/features/admin/lib/types'

export const metadata = { title: 'Costs & margins' }

const WINDOWS = [7, 30, 90]

function Sources({ data }: { data: Costs }): ReactNode {
  const total = data.totals.cost_usd || 0
  return (
    <ul className="divide-line-soft divide-y">
      {data.sources.map(s => {
        const pct = total > 0 ? (s.usd / total) * 100 : 0
        return (
          <li
            key={s.key}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-2"
          >
            <div className="min-w-0">
              <div className="text-ink text-[13px]">{s.label}</div>
              {!s.in_budget ? (
                <div className="text-warning text-[12px]">Not counted in AI budgets</div>
              ) : null}
            </div>
            <div className="col-span-2 row-start-2">
              <BarMeter pct={pct} bars={32} label={`${s.label}: ${pct.toFixed(0)}% of cost`} />
            </div>
            <div className="text-right text-[13px] font-semibold tabular-nums">{fmtUsd(s.usd)}</div>
          </li>
        )
      })}
    </ul>
  )
}

function MarginCell({ pct, gbp }: { pct: number | null; gbp: number }): ReactNode {
  const tone =
    gbp < 0
      ? 'text-danger font-semibold'
      : pct !== null && pct < 50
        ? 'text-warning font-semibold'
        : 'text-ink'
  return (
    <span className={tone}>
      {fmtGbp(gbp)}
      <span className="text-ink-3 ml-1.5 text-[12px] font-normal">
        {pct === null ? 'no revenue' : `${pct}%`}
      </span>
    </span>
  )
}

export default async function CostsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>
}): Promise<ReactNode> {
  const days = pickWindow((await searchParams).days, WINDOWS, 30)
  const data = await api<Costs>('/costs/', { query: { days } })
  const t = data.totals
  const series = data.series.map(row => ({
    date: row.date,
    value: data.sources.reduce((sum, s) => sum + (row[s.key] ?? 0), 0),
  }))
  const losing = data.accounts.filter(a => a.margin_gbp < 0).length
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Costs & margins"
        sub={`Measured provider charges against collected revenue, last ${days} days. Costs in USD are shown in GBP at $1 = £${data.fx.usd_to_gbp}.`}
        actions={
          <>
            <WindowTabs
              basePath="/costs"
              param="days"
              current={days}
              label="Time range"
              options={WINDOWS.map(d => ({ value: d, label: `${d}d` }))}
            />
            <ExportLink dataset="costs" params={{ days }} />
          </>
        }
      />
      {t.unconverted_payments > 0 ? (
        <Notice>
          {t.unconverted_payments} payment(s) are in a currency with no configured rate and are left
          out of revenue. Add the rate to{' '}
          <code className="font-mono text-[12px]">ADMIN_CONSOLE_FX_TO_GBP</code>.
        </Notice>
      ) : null}
      <StatStrip>
        <Stat
          label="Revenue collected"
          value={fmtGbp(t.revenue_gbp)}
          sub="Successful Dodo payments"
          href="/revenue"
        />
        <Stat
          label="Provider cost"
          value={fmtGbp(t.cost_gbp)}
          sub={`${fmtUsd(t.cost_usd)} measured`}
        />
        <Stat
          label="Gross margin"
          value={fmtGbp(t.margin_gbp)}
          sub={t.margin_pct === null ? 'No revenue in range' : `${t.margin_pct}% of revenue`}
        />
        <Stat
          label="Accounts losing money"
          value={losing}
          sub={`Internal use ${fmtUsd(t.internal_cost_usd)} not charged to anyone`}
        />
      </StatStrip>

      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHead title="Provider cost per day" action="USD, all sources" />
          <DailyBars
            data={series}
            unit="usd"
            label={`Provider cost per day in USD, last ${days} days`}
          />
        </Card>
        <Card>
          <CardHead title="Where the money goes" action={fmtUsd(t.cost_usd)} />
          <Sources data={data} />
          {t.outside_budget_usd > 0 ? (
            <p className="text-ink-3 mt-2 text-[12px]">
              {fmtUsd(t.outside_budget_usd)} of signal-check cost does not count toward any
              customer&apos;s AI budget, so plan limits do not cap it.
            </p>
          ) : (
            <p className="text-ink-3 mt-2 text-[12px]">
              Signal checks (mentions, shopping, reviews) are not counted in customers&apos; AI
              budgets.
            </p>
          )}
        </Card>
      </div>

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead title="Margin by customer" action="Lowest margin first" />
        </div>
        {data.accounts.length === 0 ? (
          <div className="px-3 pb-3">
            <Empty>No revenue or cost in this range.</Empty>
          </div>
        ) : (
          <TableCard minWidth="min-w-[720px]" flush>
            <thead>
              <tr>
                <th className={th}>Customer</th>
                <th className={th}>Plan</th>
                <th className={thNum}>Revenue</th>
                <th className={thNum}>Cost</th>
                <th className={thNum}>Margin</th>
              </tr>
            </thead>
            <tbody>
              {data.accounts.map(a => (
                <tr key={a.email} className={tr}>
                  <td className={`${td} max-w-[300px]`}>
                    <Link
                      href={userHref(a.email)}
                      className="block truncate font-medium hover:underline"
                    >
                      {a.email}
                    </Link>
                  </td>
                  <td className={`${td} text-ink-2`}>{a.plan_label}</td>
                  <td className={tdNum}>
                    {fmtGbp(a.revenue_gbp)}
                    {a.unconverted_payments ? (
                      <span className="text-warning ml-1 text-[11px]">
                        +{a.unconverted_payments} unconverted
                      </span>
                    ) : null}
                  </td>
                  <td className={tdNum}>
                    {fmtGbp(a.cost_gbp)}
                    <span className="text-ink-3 ml-1.5 text-[12px]">{fmtUsd(a.cost_usd)}</span>
                    {a.signals_cost_usd > 0 ? (
                      <div className="text-ink-3 text-[11px]">
                        AI {fmtUsd(a.ai_cost_usd)} · signals {fmtUsd(a.signals_cost_usd)}
                      </div>
                    ) : null}
                  </td>
                  <td className={tdNum}>
                    <MarginCell pct={a.margin_pct} gbp={a.margin_gbp} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        )}
      </Card>
    </div>
  )
}

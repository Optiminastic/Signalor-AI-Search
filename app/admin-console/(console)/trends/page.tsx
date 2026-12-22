import type { ReactNode } from 'react'

import { DailyBars } from '@/features/admin/components/DailyBars'
import {
  Card,
  CardHead,
  Empty,
  Notice,
  PageHeader,
  Stat,
  StatStrip,
} from '@/features/admin/components/ui'
import { pickWindow, WindowTabs } from '@/features/admin/components/WindowTabs'
import { api } from '@/features/admin/lib/api'
import {
  fmtDate,
  fmtDateTime,
  fmtGbp,
  fmtNumber,
  fmtRelative,
  formatValue,
  type BarUnit,
} from '@/features/admin/lib/format'
import type { DailyMetricRow, DailyMetrics } from '@/features/admin/lib/types'

export const metadata = { title: 'Trends' }

const WINDOWS = [30, 90, 365]
// Levels (customers, MRR) are only recorded nightly; one or two bars read as noise.
const MIN_LEVEL_POINTS = 7

type Metric = {
  title: string
  unit: BarUnit
  pick: (r: DailyMetricRow) => number | null
  level?: boolean
  note?: string
}

const FLOWS: Metric[] = [
  { title: 'Sign-ups', unit: 'count', pick: r => r.signups },
  { title: 'Analyses', unit: 'count', pick: r => r.analyses },
  { title: 'Revenue collected', unit: 'gbp', pick: r => r.revenue_gbp },
  { title: 'AI and signal cost', unit: 'usd', pick: r => r.llm_cost_usd + r.signals_cost_usd },
  { title: 'New paid subscriptions', unit: 'count', pick: r => r.new_paid },
  { title: 'Failed analyses', unit: 'count', pick: r => r.analyses_failed },
]

const LEVELS: Metric[] = [
  { title: 'Paying customers', unit: 'count', pick: r => r.paying_customers, level: true },
  { title: 'Estimated MRR', unit: 'gbp', pick: r => r.estimated_mrr_gbp, level: true },
  { title: 'Active in last 7 days', unit: 'count', pick: r => r.active_7d, level: true },
]

function Chart({ m, rows }: { m: Metric; rows: DailyMetricRow[] }): ReactNode {
  const points = rows.flatMap(r => {
    const v = m.pick(r)
    return v === null ? [] : [{ date: r.date, value: v }]
  })
  return (
    <Card>
      <CardHead title={m.title} action={m.level ? 'Recorded nightly' : undefined} />
      {points.length === 0 ? (
        <Empty>{m.level ? 'Recorded from the first nightly run onward.' : 'No data yet.'}</Empty>
      ) : m.level && points.length < MIN_LEVEL_POINTS ? (
        <div className="py-2">
          <div className="display text-[26px] tabular-nums">
            {formatValue(points[points.length - 1].value, m.unit)}
          </div>
          <p className="text-ink-3 mt-1 text-[12px]">
            A trend line appears after {MIN_LEVEL_POINTS} nightly runs ({points.length} so far).
          </p>
        </div>
      ) : (
        <DailyBars
          data={points}
          unit={m.unit}
          height={90}
          summary={m.level ? 'latest' : 'total'}
          period={`${points.length} day${points.length === 1 ? '' : 's'} recorded`}
          label={`${m.title} per day`}
        />
      )}
    </Card>
  )
}

export default async function TrendsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>
}): Promise<ReactNode> {
  const days = pickWindow((await searchParams).days, WINDOWS, 90)
  const data = await api<DailyMetrics>('/metrics/daily/', { query: { days } })
  const rows = data.rows
  const latest = [...rows].reverse().find(r => r.paying_customers !== null)
  const stale =
    !data.last_computed_at ||
    Date.now() - new Date(data.last_computed_at).getTime() > 36 * 3600 * 1000
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Trends"
        sub={
          data.last_computed_at
            ? `From the nightly metrics job · last run ${fmtDateTime(data.last_computed_at)}`
            : 'From the nightly metrics job'
        }
        actions={
          <WindowTabs
            basePath="/trends"
            param="days"
            current={days}
            label="Time range"
            options={WINDOWS.map(d => ({ value: d, label: d === 365 ? '1y' : `${d}d` }))}
          />
        }
      />
      {rows.length === 0 ? (
        <Notice>
          No daily metrics yet. They are written by{' '}
          <code className="font-mono text-[12px]">python manage.py snapshot_console_metrics</code>,
          scheduled nightly; run it with{' '}
          <code className="font-mono text-[12px]">--backfill 90</code> once to fill history.
        </Notice>
      ) : stale ? (
        <Notice>
          The nightly job has not run in the last 36 hours ({fmtRelative(data.last_computed_at)}).
          Check the <code className="font-mono text-[12px]">signalor-console-metrics</code> cron.
        </Notice>
      ) : null}

      {latest ? (
        <StatStrip>
          <Stat
            label="Customers"
            value={fmtNumber(latest.total_customers)}
            sub={`As of ${fmtDate(latest.date)}`}
          />
          <Stat
            label="Paying"
            value={fmtNumber(latest.paying_customers)}
            sub={`${fmtNumber(latest.past_due)} past due`}
          />
          <Stat
            label="Estimated MRR"
            value={fmtGbp(latest.estimated_mrr_gbp)}
            sub="List price × active plans"
          />
          <Stat
            label="Active, last 7 days"
            value={fmtNumber(latest.active_7d)}
            sub="Signed in or ran an analysis"
          />
        </StatStrip>
      ) : null}

      {rows.length ? (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {FLOWS.map(m => (
              <Chart key={m.title} m={m} rows={rows} />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {LEVELS.map(m => (
              <Chart key={m.title} m={m} rows={rows} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}

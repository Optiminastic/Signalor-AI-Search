import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'

import { BarMeter } from '@/features/admin/components/BarMeter'
import { DailyBars } from '@/features/admin/components/DailyBars'
import { ExportLink } from '@/features/admin/components/ExportLink'
import { FilterBar, type FilterSelect } from '@/features/admin/components/FilterBar'
import { Pagination } from '@/features/admin/components/Pagination'
import { ShareBars } from '@/features/admin/components/ShareBars'
import {
  Card,
  CardHead,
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
import { pickWindow, WindowTabs } from '@/features/admin/components/WindowTabs'
import { api } from '@/features/admin/lib/api'
import { fmtCompact, fmtDate, fmtRelative, fmtUsd, usageHref } from '@/features/admin/lib/format'
import type { AIUsageList, AIUsageRow } from '@/features/admin/lib/types'

export const metadata = { title: 'AI usage' }

const WINDOWS = [7, 30, 90]

type Search = Record<string, string | undefined>

const FILTERS: FilterSelect[] = [
  {
    name: 'plan',
    label: 'All plans',
    options: [
      { value: 'starter', label: 'Self-Serve Brand' },
      { value: 'agency', label: 'Agency Starter' },
      { value: 'pro', label: 'Managed Growth' },
      { value: 'business', label: 'Max' },
      { value: 'none', label: 'No plan' },
      { value: 'internal', label: 'Internal' },
    ],
  },
  {
    name: 'flag',
    label: 'No flag',
    options: [
      { value: 'spike', label: 'Spend spiked (24h)' },
      { value: 'near_budget', label: 'At 80%+ of AI budget' },
      { value: 'over_budget', label: 'Over AI budget' },
    ],
  },
  {
    name: 'sort',
    label: 'Highest AI spend',
    options: [
      { value: 'calls', label: 'Most AI calls' },
      { value: 'budget', label: 'Highest budget use' },
      { value: 'last_used', label: 'Recently used AI' },
      { value: 'email', label: 'Email A–Z' },
    ],
  },
]

function BudgetCell({ r }: { r: AIUsageRow }): ReactNode {
  if (!r.known_account) return <span className="text-ink-3 text-[12px]">–</span>
  if (r.budget_pct === null) return <span className="text-ink-3 text-[12px]">Uncapped</span>
  const hot = r.budget_pct >= 80
  return (
    <span className="flex items-center justify-end gap-1.5">
      <BarMeter pct={r.budget_pct} bars={16} label={`AI budget used: ${r.budget_pct}%`} />
      <span
        className={`w-9 text-right text-[12px] tabular-nums ${hot ? 'text-danger font-semibold' : 'text-ink-3'}`}
      >
        {Math.round(r.budget_pct)}%
      </span>
    </span>
  )
}

function Row({ r, days }: { r: AIUsageRow; days: number }): ReactNode {
  return (
    <tr className={tr}>
      <td className={`${td} max-w-[300px]`}>
        <Link
          href={usageHref(r.email, days)}
          className="text-ink block truncate font-medium hover:underline"
        >
          {r.email}
        </Link>
        <div className="text-ink-3 flex items-center gap-1.5 truncate text-[12px]">
          <span className="truncate">{r.plan_label}</span>
          {r.spike ? <Pill tone="bad">Spike</Pill> : null}
          {r.failed_calls ? <Pill tone="warn">{r.failed_calls} failed</Pill> : null}
        </div>
      </td>
      <td className={`${tdNum} font-semibold`}>{fmtUsd(r.spend_usd)}</td>
      <td className={`${tdNum} hidden md:table-cell`}>{r.calls.toLocaleString('en-US')}</td>
      <td className={`${tdNum} hidden lg:table-cell`}>{fmtCompact(r.tokens)}</td>
      <td className={`${td} text-ink-2 hidden md:table-cell`}>{r.top_feature_label}</td>
      <td className={tdNum}>
        <BudgetCell r={r} />
      </td>
      <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtRelative(r.last_used_at)}</td>
    </tr>
  )
}

export default async function AIUsagePage({
  searchParams,
}: {
  searchParams: Promise<Search>
}): Promise<ReactNode> {
  const params = await searchParams
  const days = pickWindow(params.days, WINDOWS, 30)
  const data = await api<AIUsageList>('/ai-usage/', {
    query: {
      days,
      q: params.q,
      plan: params.plan,
      flag: params.flag,
      sort: params.sort,
      order: params.order,
      page: params.page,
      page_size: 50,
    },
  })
  const t = data.totals
  const avgPerUser = t.active_users ? t.spend_usd / t.active_users : 0
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="AI usage"
        sub="What every account spends on AI: each call the provider charged us for, by feature and model. No prompt or answer text is kept."
        actions={
          <>
            <WindowTabs
              basePath="/ai-usage"
              param="days"
              current={days}
              label="Time range"
              options={WINDOWS.map(d => ({ value: d, label: `${d}d` }))}
            />
            <ExportLink dataset="ai-usage" params={{ ...params, days }} />
          </>
        }
      />
      {data.tracking_since === null ? (
        <Notice tone="info">
          No AI calls recorded yet. Per-call tracking starts with the next AI call after this
          release; earlier spend still shows on each user&apos;s budget.
        </Notice>
      ) : new Date(data.tracking_since).getTime() > Date.now() - days * 86_400_000 ? (
        <Notice tone="info">
          Per-call tracking started on {fmtDate(data.tracking_since)}, so this range is partial.
        </Notice>
      ) : null}

      <StatStrip>
        <Stat
          label="AI spend"
          value={fmtUsd(t.spend_usd)}
          sub={`${t.calls.toLocaleString('en-US')} calls · ${fmtUsd(t.avg_cost_per_call_usd, 4)} each`}
        />
        <Stat
          label="Accounts using AI"
          value={t.active_users}
          sub={
            t.active_users > 10
              ? `${fmtUsd(avgPerUser)} per account · top 10 are ${Math.round(t.top10_share_pct)}% of it`
              : `${fmtUsd(avgPerUser)} per account on average`
          }
        />
        <Stat
          label="Need a look"
          value={t.spiking_users + t.near_budget_users}
          sub={`${t.spiking_users} spiking · ${t.near_budget_users} at 80%+ of budget`}
          href={
            t.spiking_users
              ? '/ai-usage?flag=spike'
              : t.near_budget_users
                ? '/ai-usage?flag=near_budget'
                : undefined
          }
        />
        <Stat
          label="Failed calls"
          value={t.failed_calls}
          sub={`${t.calls ? ((t.failed_calls / t.calls) * 100).toFixed(1) : '0'}% of calls · ${fmtUsd(t.unattributed_usd)} not tied to an account`}
        />
      </StatStrip>

      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHead title="AI spend per day" />
          <DailyBars
            data={data.daily.map(d => ({ date: d.date, value: d.spend_usd }))}
            unit="usd"
            label="AI spend per day"
            period={`Last ${days} days`}
          />
        </Card>
        <Card>
          <CardHead title="By feature" />
          <ShareBars items={data.features} empty="No AI calls in this range." />
        </Card>
      </div>

      <Suspense>
        <FilterBar selects={FILTERS} placeholder="Search email" />
      </Suspense>
      {data.results.length === 0 ? (
        <Empty>No accounts match these filters.</Empty>
      ) : (
        <TableCard minWidth="min-w-[640px] md:min-w-[860px] lg:min-w-[1000px]">
          <thead>
            <tr>
              <th className={th}>Account</th>
              <th className={thNum}>AI spend {days}d</th>
              <th className={`${thNum} hidden md:table-cell`}>Calls</th>
              <th className={`${thNum} hidden lg:table-cell`}>Tokens</th>
              <th className={`${th} hidden md:table-cell`}>Mostly on</th>
              <th className={thNum}>Budget 30d</th>
              <th className={th}>Last used</th>
            </tr>
          </thead>
          <tbody>
            {data.results.map(r => (
              <Row key={r.email} r={r} days={days} />
            ))}
          </tbody>
        </TableCard>
      )}
      <Pagination
        basePath="/ai-usage"
        params={{ ...params, days: String(days) }}
        page={data.page}
        pageSize={data.page_size}
        count={data.count}
      />

      <Card>
        <CardHead title="By model" action="Top 8" />
        <ShareBars items={data.models} empty="No AI calls in this range." />
      </Card>
    </div>
  )
}

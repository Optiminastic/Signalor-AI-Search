import Link from 'next/link'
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
import { api } from '@/features/admin/lib/api'
import { fmtGbp, fmtNumber, fmtUsd, userHref } from '@/features/admin/lib/format'
import type { Overview } from '@/features/admin/lib/types'

export const metadata = { title: 'Overview' }

function PlanMix({ data }: { data: Overview['revenue'] }): ReactNode {
  if (data.by_plan.length === 0) return <Empty>No paying customers yet.</Empty>
  const total = data.by_plan.reduce((sum, p) => sum + p.count, 0) || 1
  return (
    <ul className="space-y-3">
      {data.by_plan.map(p => (
        <li key={p.plan} className="text-[13px]">
          <div className="flex items-center justify-between">
            <span className="text-ink-2">{p.label}</span>
            <span className="font-medium tabular-nums">
              {p.count}
              <span className="text-ink-3 ml-1.5 font-normal">
                {Math.round((p.count / total) * 100)}%
              </span>
            </span>
          </div>
          <div className="bg-mist mt-1.5 h-1.5 rounded-sm" aria-hidden="true">
            <div
              className="bg-primary h-full rounded-sm"
              style={{ width: `${(p.count / total) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

function TopSpenders({ rows }: { rows: Overview['top_spenders'] }): ReactNode {
  if (rows.length === 0) return <Empty>No AI spend in the last 30 days.</Empty>
  return (
    <ul className="divide-line-soft divide-y">
      {rows.map(r => (
        <li key={r.email} className="flex items-center justify-between gap-3 py-1.5 text-[13px]">
          <Link href={userHref(r.email)} className="text-ink min-w-0 truncate hover:underline">
            {r.email}
          </Link>
          <span className="flex-none text-right tabular-nums">
            <span className="font-semibold">{fmtUsd(r.llm_spend_30d)}</span>
            <span className="text-ink-3 ml-2">
              {r.ai_budget_pct === null ? 'uncapped' : `${r.ai_budget_pct}% of budget`}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export default async function OverviewPage(): Promise<ReactNode> {
  const o = await api<Overview>('/overview/')
  const u = o.users
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Overview"
        sub="Customers only. Internal (@optiminastic.com) accounts are excluded."
      />
      {!o.directory_connected ? (
        <Notice>
          Sign-in data is not connected, so sign-ups and activity only count people who have used
          the product. Set{' '}
          <code className="font-mono text-[12px]">AUTH_DIRECTORY_DATABASE_URL</code> on the backend
          to include everyone who signed up.
        </Notice>
      ) : null}

      <StatStrip cols="sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          href="/users"
          label="Users"
          value={fmtNumber(u.total)}
          sub={`${u.signups_7d} new this week · ${u.signups_30d} in 30 days`}
        />
        <Stat
          href="/users?sort=last_active"
          label="Active, last 7 days"
          value={fmtNumber(u.active_7d)}
          sub={`${u.active_30d} active in 30 days`}
        />
        <Stat
          href="/users?status=active"
          label="Paying customers"
          value={fmtNumber(o.revenue.paying_customers)}
          sub={`${o.revenue.new_paid_30d} new in 30 days`}
        />
        <Stat
          label="Estimated MRR"
          value={fmtGbp(o.revenue.estimated_mrr_gbp)}
          sub="List price × active plans"
        />
      </StatStrip>

      <StatStrip cols="sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          href="/users?sort=spend"
          label="AI spend, 30 days"
          value={fmtUsd(o.llm.spend_30d_usd)}
          sub="Measured provider charges"
        />
        <Stat
          label="Analyses, last 24h"
          value={fmtNumber(o.runs.last_24h)}
          sub={`${o.runs.completed_24h} complete · ${o.runs.failed_24h} failed`}
        />
        <Stat
          label="Stuck runs"
          value={fmtNumber(o.runs.stuck)}
          sub="Unfinished after 2 hours (last 7 days)"
        />
        <Stat
          href="/users?flag=near_limit&sort=budget"
          label="Needs attention"
          value={fmtNumber(o.revenue.past_due + u.near_limit)}
          sub={`${o.revenue.past_due} past due · ${u.near_limit} at 80%+ of AI budget`}
        />
      </StatStrip>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card>
          <CardHead
            title="Sign-ups per day"
            action={
              <Link href="/users?sort=signed_up" className="hover:text-ink">
                View users
              </Link>
            }
          />
          <DailyBars
            data={o.series.signups_30d}
            unit="count"
            label="Sign-ups per day, last 30 days"
          />
        </Card>
        <Card>
          <CardHead
            title="AI spend per day"
            action={
              <Link href="/users?sort=spend" className="hover:text-ink">
                Top spenders
              </Link>
            }
          />
          <DailyBars
            data={o.series.llm_spend_30d}
            unit="usd"
            label="AI spend per day in USD, last 30 days"
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[1fr_2fr]">
        <Card>
          <CardHead
            title="Paying customers by plan"
            action={`${o.revenue.canceled_30d} cancelled in 30 days`}
          />
          <PlanMix data={o.revenue} />
        </Card>
        <Card>
          <CardHead
            title="Top AI spenders, 30 days"
            action={
              <Link href="/users?flag=near_limit" className="hover:text-ink">
                Near budget
              </Link>
            }
          />
          <TopSpenders rows={o.top_spenders} />
        </Card>
      </div>
    </div>
  )
}

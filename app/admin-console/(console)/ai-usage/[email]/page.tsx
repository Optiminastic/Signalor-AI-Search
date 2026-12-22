import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { BarMeter } from '@/features/admin/components/BarMeter'
import { DailyBars } from '@/features/admin/components/DailyBars'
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
  statusTone,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { pickWindow, WindowTabs } from '@/features/admin/components/WindowTabs'
import { api, ApiError } from '@/features/admin/lib/api'
import {
  fmtCompact,
  fmtDate,
  fmtDateTime,
  fmtNumber,
  fmtUsd,
  titleCase,
  userHref,
} from '@/features/admin/lib/format'
import type { AIUsageAccount } from '@/features/admin/lib/types'

const WINDOWS = [7, 30, 90]

type Props = { params: Promise<{ email: string }>; searchParams: Promise<{ days?: string }> }

export async function generateMetadata({ params }: Props): Promise<{ title: string }> {
  return { title: `AI usage · ${decodeURIComponent((await params).email)}` }
}

async function load(email: string, days: number): Promise<AIUsageAccount> {
  try {
    return await api<AIUsageAccount>(`/ai-usage/${encodeURIComponent(email)}/`, { query: { days } })
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) notFound()
    throw err
  }
}

function fmtMs(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`
}

function Budget({ b }: { b: AIUsageAccount['budget'] }): ReactNode {
  if (b.limit_usd === null) {
    return (
      <Stat
        label="AI budget"
        value="Uncapped"
        sub={`${fmtUsd(b.spent_usd)} counted in ${b.window_days} days`}
      />
    )
  }
  return (
    <Stat
      label="AI budget"
      value={`${Math.round(b.pct ?? 0)}%`}
      sub={
        <span className="flex items-center gap-2">
          <BarMeter pct={b.pct} bars={16} label={`AI budget used: ${b.pct}%`} />
          <span>
            {fmtUsd(b.spent_usd)} of {fmtUsd(b.limit_usd)} · {b.window_days}d
          </span>
        </span>
      }
    />
  )
}

export default async function AIUsageAccountPage({
  params,
  searchParams,
}: Props): Promise<ReactNode> {
  const email = decodeURIComponent((await params).email)
  const days = pickWindow((await searchParams).days, WINDOWS, 30)
  const d = await load(email, days)
  const t = d.totals
  const base = `/ai-usage/${encodeURIComponent(email)}`
  return (
    <div className="cat-rise space-y-5">
      <Link
        href={`/ai-usage?days=${days}`}
        className="text-ink-2 hover:text-ink inline-flex items-center gap-1.5 text-[13px]"
      >
        <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
        All AI usage
      </Link>
      <PageHeader
        title={email}
        sub={
          <span className="flex flex-wrap items-center gap-2">
            AI calls charged to this account.
            <Link
              href={userHref(email)}
              className="text-ink inline-flex items-center gap-1 font-medium hover:underline"
            >
              Open user
              <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </span>
        }
        actions={
          <WindowTabs
            basePath={base}
            param="days"
            current={days}
            label="Time range"
            options={WINDOWS.map(w => ({ value: w, label: `${w}d` }))}
          />
        }
      />
      {d.spike ? (
        <Notice>
          Spend spiked: {fmtUsd(d.spike.last_24h_usd)} in the last 24 hours
          {d.spike.baseline_daily_usd > 0
            ? `, against about ${fmtUsd(d.spike.baseline_daily_usd)} on a usual day.`
            : ', with no earlier usage to compare against.'}
        </Notice>
      ) : null}
      {d.tracking_since && new Date(d.tracking_since).getTime() > Date.now() - days * 86_400_000 ? (
        <Notice tone="info">
          Per-call tracking started on {fmtDate(d.tracking_since)}, so this range is partial. The AI
          budget figure counts all spend.
        </Notice>
      ) : null}

      <StatStrip>
        <Stat
          label={`AI spend, ${days} days`}
          value={fmtUsd(t.spend_usd)}
          sub={`${t.calls.toLocaleString('en-US')} calls · ${fmtUsd(t.avg_cost_per_call_usd, 4)} each`}
        />
        <Stat
          label="Tokens"
          value={fmtCompact(t.tokens_in + t.tokens_out)}
          sub={`${fmtCompact(t.tokens_in)} in · ${fmtCompact(t.tokens_out)} out · ${fmtCompact(t.cached_tokens)} cached`}
        />
        <Stat
          label="Failed calls"
          value={t.failed_calls}
          sub={`Average answer in ${fmtMs(t.avg_duration_ms)}`}
        />
        <Budget b={d.budget} />
      </StatStrip>

      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHead title="AI spend per day" />
          <DailyBars
            data={d.daily.map(x => ({ date: x.date, value: x.spend_usd }))}
            unit="usd"
            label="AI spend per day"
            period={`Last ${days} days`}
          />
        </Card>
        <Card>
          <CardHead title="By feature" />
          <ShareBars items={d.features} empty="No AI calls in this range." />
        </Card>
      </div>

      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead title="Costliest analyses" action="Top 10" />
          </div>
          {d.top_runs.length === 0 ? (
            <div className="px-3 pb-3">
              <Empty>No analysis spend in this range.</Empty>
            </div>
          ) : (
            <TableCard minWidth="min-w-[520px]" flush>
              <thead>
                <tr>
                  <th className={th}>Analysis</th>
                  <th className={th}>Status</th>
                  <th className={thNum}>Calls</th>
                  <th className={thNum}>Spend</th>
                </tr>
              </thead>
              <tbody>
                {d.top_runs.map(r => (
                  <tr key={r.run_id} className={tr}>
                    <td className={`${td} max-w-[280px]`}>
                      <div className="truncate font-medium" title={r.url}>
                        {r.url || `Run ${r.run_id}`}
                      </div>
                      <div className="text-ink-3 text-[12px]">
                        {r.started_at ? fmtDateTime(r.started_at) : 'Deleted'}
                      </div>
                    </td>
                    <td className={td}>
                      <Pill tone={statusTone(r.status)}>{titleCase(r.status)}</Pill>
                    </td>
                    <td className={tdNum}>{r.calls}</td>
                    <td className={`${tdNum} font-semibold`}>{fmtUsd(r.spend_usd)}</td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Card>
        <Card>
          <CardHead title="By model" />
          <ShareBars items={d.models} empty="No AI calls in this range." />
        </Card>
      </div>

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead title="Latest AI calls" action="Newest 50" />
        </div>
        {d.recent_calls.length === 0 ? (
          <div className="px-3 pb-3">
            <Empty>No AI calls in this range.</Empty>
          </div>
        ) : (
          <TableCard minWidth="min-w-[760px]" flush>
            <thead>
              <tr>
                <th className={th}>When</th>
                <th className={th}>Feature</th>
                <th className={th}>Model</th>
                <th className={thNum}>Tokens in / out</th>
                <th className={thNum}>Time</th>
                <th className={thNum}>Cost</th>
              </tr>
            </thead>
            <tbody>
              {d.recent_calls.map((c, i) => (
                <tr key={`${c.at}-${i}`} className={tr}>
                  <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtDateTime(c.at)}</td>
                  <td className={`${td} max-w-[240px]`}>
                    <div className="flex items-center gap-1.5">
                      <span>{c.feature_label}</span>
                      {!c.ok ? <Pill tone="bad">Failed</Pill> : null}
                      {c.web_search ? <Pill>Web search</Pill> : null}
                    </div>
                    <div className="text-ink-3 truncate text-[12px]" title={c.purpose}>
                      {c.purpose}
                    </div>
                  </td>
                  <td className={`${td} text-ink-2 max-w-[200px] truncate`} title={c.model}>
                    {c.model}
                  </td>
                  <td className={tdNum}>
                    {fmtNumber(c.tokens_in)} / {fmtNumber(c.tokens_out)}
                  </td>
                  <td className={tdNum}>{fmtMs(c.duration_ms)}</td>
                  <td className={`${tdNum} font-semibold`}>{fmtUsd(c.cost_usd, 4)}</td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        )}
      </Card>
    </div>
  )
}

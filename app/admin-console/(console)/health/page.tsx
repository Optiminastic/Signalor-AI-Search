import Link from 'next/link'
import type { ReactNode } from 'react'

import { ConfirmAction } from '@/features/admin/components/ConfirmAction'
import { HealthPill } from '@/features/admin/components/HealthPill'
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
  th,
  tr,
} from '@/features/admin/components/ui'
import { retryRunAction, stopRunAction } from '@/features/admin/lib/actions'
import { api } from '@/features/admin/lib/api'
import { fmtDateTime, fmtRelative, titleCase, userHref } from '@/features/admin/lib/format'
import type { RunRow, SystemHealth } from '@/features/admin/lib/types'

export const metadata = { title: 'System health' }
export const dynamic = 'force-dynamic'

const OVERALL: Record<SystemHealth['overall'], string> = {
  ok: 'Everything is running.',
  warn: 'Something needs attention.',
  down: 'Something is down.',
  unknown: 'Some checks could not tell. See below.',
}

function minutes(m: number | null): string {
  if (m === null) return '–'
  if (m < 90) return `${Math.round(m)} min`
  if (m < 48 * 60) return `${(m / 60).toFixed(1)} h`
  return `${Math.round(m / 1440)} days`
}

function RunsTable({
  rows,
  empty,
  showError,
  stoppable,
}: {
  rows: RunRow[]
  empty: string
  showError?: boolean
  stoppable?: boolean
}): ReactNode {
  if (rows.length === 0)
    return (
      <div className="px-3 pb-3">
        <Empty>{empty}</Empty>
      </div>
    )
  return (
    <TableCard minWidth="min-w-[520px]" flush>
      <thead>
        <tr>
          <th className={th}>Brand</th>
          <th className={th}>Status</th>
          <th className={th}>{showError ? 'Error' : 'Stage'}</th>
          <th className={th}>Started</th>
          {stoppable ? (
            <th className={th}>
              <span className="sr-only">Action</span>
            </th>
          ) : null}
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.slug || r.created_at} className={tr}>
            <td className={`${td} max-w-[240px]`}>
              <div className="truncate font-medium">{r.brand}</div>
              {r.email ? (
                <Link
                  href={userHref(r.email)}
                  className="text-ink-3 block truncate text-[12px] hover:underline"
                >
                  {r.email}
                </Link>
              ) : null}
            </td>
            <td className={td}>
              <Pill tone={statusTone(r.status)}>{titleCase(r.status)}</Pill>
            </td>
            <td className={`${td} text-ink-2 max-w-[360px] text-[12px]`}>
              {showError ? (
                <span className="line-clamp-2" title={r.error}>
                  {r.error || 'No error message recorded'}
                </span>
              ) : (
                <span>
                  {r.phase || '–'}
                  {r.progress ? ` · ${r.progress}%` : ''}
                </span>
              )}
            </td>
            <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtRelative(r.created_at)}</td>
            {stoppable ? (
              <td className={`${td} text-right`}>
                <div className="flex justify-end gap-1.5">
                  <ConfirmAction
                    trigger="Retry"
                    title="Start this analysis again?"
                    label={`Retry analysis for ${r.brand}`}
                    consequence={`${r.brand}: closes this stuck run and starts a fresh one with the same settings. It counts toward the customer's monthly analyses and AI budget, and is refused if either is used up.`}
                    confirmLabel="Start again"
                    action={retryRunAction.bind(null, r.slug)}
                  />
                  <ConfirmAction
                    trigger="Stop"
                    title="Stop this analysis?"
                    label={`Stop analysis for ${r.brand}`}
                    consequence={`${r.brand}: marks the run failed and tells the customer to run it again. Only runs silent for 2+ hours can be stopped.`}
                    confirmLabel="Stop analysis"
                    action={stopRunAction.bind(null, r.slug)}
                  />
                </div>
              </td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </TableCard>
  )
}

export default async function HealthPage(): Promise<ReactNode> {
  const h = await api<SystemHealth>('/health/')
  const p = h.pipeline
  const inFlight = ['pending', 'crawling', 'analyzing', 'scoring'].reduce(
    (n, k) => n + (p.last_24h[k] ?? 0),
    0,
  )
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="System health"
        sub={<>Checked {fmtDateTime(h.checked_at)}. Reload the page to check again.</>}
        actions={
          <>
            <HealthPill status={h.overall} label={OVERALL[h.overall]} />
            <Link href="/ai-usage" className="btn btn-sm">
              AI usage per account
            </Link>
          </>
        }
      />

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead title="Services" />
        </div>
        <ul className="divide-line-soft divide-y">
          {h.services.map(s => (
            <li
              key={s.key}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-ink text-[13px] font-medium">{s.label}</div>
                <div className="text-ink-3 text-[12px]">{s.detail}</div>
              </div>
              <HealthPill status={s.status} />
            </li>
          ))}
        </ul>
      </Card>

      <StatStrip>
        <Stat
          label="Analyses, last 24h"
          value={(p.last_24h.complete ?? 0) + (p.last_24h.failed ?? 0) + inFlight}
          sub={`${p.last_24h.complete ?? 0} complete · ${inFlight} in progress`}
        />
        <Stat
          label="Failure rate, last 24h"
          value={p.failure_rate_24h === null ? '–' : `${p.failure_rate_24h}%`}
          sub={`${p.last_24h.failed ?? 0} failed · ${p.failed_7d} in 7 days`}
        />
        <Stat
          label="Stuck runs"
          value={p.stuck.length}
          sub="Unfinished after 2 hours (last 7 days)"
        />
        <Stat
          label="Typical run time"
          value={minutes(p.median_minutes_7d)}
          sub="Median of completed runs, 7 days"
        />
      </StatStrip>

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead
            title="Growth Agent checks"
            action={
              <Link href="/growth" className="hover:text-ink">
                Open Growth Agent
              </Link>
            }
          />
        </div>
        {h.growth_problems.length === 0 ? (
          <div className="px-3 pb-3">
            <Empty>No problems: the scheduler is running and approved actions are sending.</Empty>
          </div>
        ) : (
          <ul className="divide-line-soft divide-y">
            {h.growth_problems.map(g => (
              <li key={g.key} className="text-ink flex items-start gap-2 px-3 py-2.5 text-[13px]">
                <HealthPill status="warn" label="Problem" />
                <span>{g.message}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead title="Stuck analyses" action="Oldest first" />
          </div>
          <RunsTable rows={p.stuck} empty="Nothing stuck in the last 7 days." stoppable />
        </Card>
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead title="Recent failures" action="Last 7 days, newest first" />
          </div>
          <RunsTable
            rows={p.recent_failures}
            empty="No failed analyses in the last 7 days."
            showError
          />
        </Card>
      </div>
    </div>
  )
}

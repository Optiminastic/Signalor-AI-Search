import Link from 'next/link'
import type { ReactNode } from 'react'

import {
  Card,
  CardHead,
  Empty,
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
import { fmtRelative, titleCase, userHref } from '@/features/admin/lib/format'
import type { DripOverview } from '@/features/admin/lib/types'

export const metadata = { title: 'Email drip' }

const WINDOWS = [7, 30, 90]

export default async function DripPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>
}): Promise<ReactNode> {
  const days = pickWindow((await searchParams).days, WINDOWS, 30)
  const d = await api<DripOverview>('/drip/', { query: { days } })
  const sent = d.steps.reduce((n, s) => n + s.sent, 0)
  const failed = d.steps.reduce((n, s) => n + s.failed, 0)
  const maxStep = Math.max(1, ...d.steps.map(s => s.sent + s.failed))
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Email drip"
        sub={`The ${d.total_steps}-email pricing sequence. Sends and failures only: opens and clicks are not recorded.`}
        actions={
          <WindowTabs
            basePath="/drip"
            param="days"
            current={days}
            label="Time range"
            options={WINDOWS.map(n => ({ value: n, label: `${n}d` }))}
          />
        }
      />
      <StatStrip>
        <Stat
          label="In the sequence"
          value={d.people.in_sequence}
          sub={`${d.people.entered_in_window} joined in the last ${days} days`}
        />
        <Stat label="Finished" value={d.people.finished} sub={`Got all ${d.total_steps} emails`} />
        <Stat
          label="Stopped early"
          value={d.people.stopped}
          sub={
            d.people.stopped_by_reason
              .slice(0, 2)
              .map(r => `${r.count} ${titleCase(r.reason).toLowerCase()}`)
              .join(' · ') || 'None'
          }
        />
        <Stat
          label="Emails sent"
          value={sent}
          sub={failed ? `${failed} failed in ${days} days` : `No failures in ${days} days`}
        />
      </StatStrip>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card>
          <CardHead title="Sends by email" action={`Last ${days} days`} />
          <ul className="space-y-2.5">
            {d.steps.map(s => (
              <li key={s.step} className="text-[13px]">
                <div className="mb-1 flex justify-between">
                  <span className="text-ink-2">Email {s.step}</span>
                  <span className="tabular-nums">
                    <span className="font-semibold">{s.sent}</span> sent
                    {s.failed ? <span className="text-danger"> · {s.failed} failed</span> : null}
                  </span>
                </div>
                <div
                  className="bg-line-soft flex h-2 gap-[2px] overflow-hidden rounded-sm"
                  aria-hidden="true"
                >
                  <div className="bg-primary" style={{ width: `${(s.sent / maxStep) * 100}%` }} />
                  {s.failed ? (
                    <div
                      className="bg-danger/60"
                      style={{ width: `${(s.failed / maxStep) * 100}%` }}
                    />
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead title="Failing now" action="Gives up after 5 failures in a row" />
          </div>
          {d.failing.length === 0 ? (
            <div className="px-3 pb-3">
              <Empty>No one is failing.</Empty>
            </div>
          ) : (
            <TableCard minWidth="min-w-[420px]" flush>
              <thead>
                <tr>
                  <th className={th}>Person</th>
                  <th className={thNum}>Next email</th>
                  <th className={thNum}>Failures</th>
                </tr>
              </thead>
              <tbody>
                {d.failing.map(f => (
                  <tr key={f.email} className={tr}>
                    <td className={`${td} max-w-[260px]`}>
                      <Link href={userHref(f.email)} className="block truncate hover:underline">
                        {f.email}
                      </Link>
                    </td>
                    <td className={tdNum}>{f.step + 1}</td>
                    <td className={tdNum}>
                      {f.failures} of {f.gives_up_at}
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Card>
      </div>

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead title="Recent failures" action="Newest first" />
        </div>
        {d.recent_failures.length === 0 ? (
          <div className="px-3 pb-3">
            <Empty>No failed sends in this range.</Empty>
          </div>
        ) : (
          <TableCard minWidth="min-w-[600px]" flush>
            <thead>
              <tr>
                <th className={th}>When</th>
                <th className={th}>Person</th>
                <th className={th}>Email</th>
                <th className={th}>Error</th>
              </tr>
            </thead>
            <tbody>
              {d.recent_failures.map((f, i) => (
                <tr key={`${f.email}-${f.sent_at}-${i}`} className={tr}>
                  <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtRelative(f.sent_at)}</td>
                  <td className={`${td} max-w-[220px]`}>
                    <Link href={userHref(f.email)} className="block truncate hover:underline">
                      {f.email}
                    </Link>
                  </td>
                  <td className={td}>
                    <Pill>Email {f.step}</Pill>
                  </td>
                  <td className={`${td} text-ink-2 max-w-[360px] text-[12px]`}>
                    <span className="line-clamp-2">{f.error || 'No error text'}</span>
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

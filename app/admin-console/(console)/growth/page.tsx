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
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { killSwitchAction, releaseKillSwitchAction } from '@/features/admin/lib/actions'
import { api } from '@/features/admin/lib/api'
import { fmtRelative, titleCase, userHref } from '@/features/admin/lib/format'
import type { GrowthOverview, GrowthRow } from '@/features/admin/lib/types'

export const metadata = { title: 'Growth Agent' }

function State({ r }: { r: GrowthRow }): ReactNode {
  if (r.kill_switch) return <HealthPill status="down" label="Kill switch on" />
  if (r.stale) return <HealthPill status="warn" label="Not ticking" />
  return (
    <Pill tone={statusTone(r.status === 'onboarding' ? 'pending' : r.status)}>
      {titleCase(r.status)}
    </Pill>
  )
}

function Count({ n, tone }: { n: number; tone?: 'bad' | 'warn' }): ReactNode {
  if (!n) return <span className="text-ink-3">0</span>
  return (
    <span
      className={
        tone === 'bad'
          ? 'text-danger font-semibold'
          : tone === 'warn'
            ? 'text-warning font-semibold'
            : 'font-semibold'
      }
    >
      {n}
    </span>
  )
}

export default async function GrowthPage(): Promise<ReactNode> {
  const g = await api<GrowthOverview>('/growth/')
  const a = g.actions
  const o = g.outreach_30d
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Growth Agent"
        sub="Every brand's programme, what is waiting on customers, and what outreach brought back."
      />
      <StatStrip>
        <Stat
          label="Programmes running"
          value={g.programs.running}
          sub={`${g.programs.total} total · ${g.programs.kill_switched} kill-switched`}
        />
        <Stat
          label="Not ticking"
          value={g.programs.stale}
          sub="Running but no round in 45 min"
          href="/health"
        />
        <Stat
          label="Waiting on customers"
          value={a.awaiting_approval}
          sub={`${a.approved_waiting_to_send} approved, waiting to send`}
        />
        <Stat
          label="Outcome unknown"
          value={a.needs_reconciliation}
          sub={`${a.failed_total} failed actions in total`}
        />
      </StatStrip>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card>
          <CardHead
            title="Actions, last 7 days"
            action={`${a.succeeded_7d} done · ${a.failed_7d} failed`}
          />
          {a.by_kind_7d.length === 0 ? (
            <Empty>No actions finished in the last 7 days.</Empty>
          ) : (
            <ul className="divide-line-soft divide-y">
              {a.by_kind_7d.map(k => (
                <li key={k.kind} className="flex items-center justify-between py-2 text-[13px]">
                  <span className="text-ink-2">{k.label}</span>
                  <span className="tabular-nums">
                    <span className="font-semibold">{k.succeeded}</span> done
                    {k.failed ? <span className="text-danger ml-2">{k.failed} failed</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHead
            title="Outreach, last 30 days"
            action={o.reply_rate === null ? 'No emails sent' : `${o.reply_rate}% reply rate`}
          />
          <dl className="divide-line-soft divide-y">
            {[
              ['Emails sent', o.sent],
              ['Replies', o.replied],
              ['Opted out', o.opted_out],
            ].map(([label, n]) => (
              <div key={label as string} className="flex justify-between py-2 text-[13px]">
                <dt className="text-ink-2">{label}</dt>
                <dd className="font-semibold tabular-nums">{n}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {g.rows.length === 0 ? (
        <Empty>No brand has a Growth Agent programme yet.</Empty>
      ) : (
        <TableCard minWidth="min-w-[1020px]">
          <thead>
            <tr>
              <th className={th}>Brand</th>
              <th className={th}>State</th>
              <th className={th}>Last round</th>
              <th className={thNum}>Awaiting approval</th>
              <th className={thNum}>Outcome unknown</th>
              <th className={thNum}>Failed</th>
              <th className={thNum}>Outreach 30d</th>
              <th className={th}>
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {g.rows.map(r => (
              <tr key={r.slug} className={tr}>
                <td className={`${td} max-w-[260px]`}>
                  <div className="truncate font-medium">{r.brand}</div>
                  <Link
                    href={userHref(r.owner_email)}
                    className="text-ink-3 block truncate text-[12px] hover:underline"
                  >
                    {r.owner_email}
                  </Link>
                </td>
                <td className={td}>
                  <State r={r} />
                </td>
                <td className={`${td} text-ink-2 whitespace-nowrap`}>
                  {r.last_tick_at ? fmtRelative(r.last_tick_at) : 'Never'}
                </td>
                <td className={tdNum}>
                  <Count n={r.awaiting_approval} />
                </td>
                <td className={tdNum}>
                  <Count n={r.needs_reconciliation} tone="warn" />
                </td>
                <td className={tdNum}>
                  <Count n={r.failed} tone="bad" />
                </td>
                <td className={tdNum}>
                  {r.outreach_30d}
                  <span className="text-ink-3 ml-1.5 text-[12px]">{r.replies_30d} replied</span>
                </td>
                <td className={`${td} text-right`}>
                  {r.kill_switch ? (
                    <ConfirmAction
                      trigger="Turn off"
                      title="Turn off the kill switch?"
                      label={`Turn off kill switch for ${r.brand}`}
                      consequence={`${r.brand}: the Growth Agent resumes at its next round.${r.approved_waiting ? ` ${r.approved_waiting} action(s) the customer already approved will then be sent.` : ' Nothing is waiting to be sent.'} Every action still passes the approval and safety checks. Refused while the brand has an unresolved safety change.`}
                      confirmLabel="Turn off kill switch"
                      action={releaseKillSwitchAction.bind(null, r.slug)}
                    />
                  ) : r.status === 'stopped' ? null : (
                    <ConfirmAction
                      trigger="Kill switch"
                      title="Turn on the kill switch?"
                      label={`Turn on kill switch for ${r.brand}`}
                      consequence={`${r.brand}: stops the Growth Agent from sending or publishing anything. Staff can turn it back off here once the cause is resolved.`}
                      confirmLabel="Turn on kill switch"
                      action={killSwitchAction.bind(null, r.slug)}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
    </div>
  )
}

import type { ReactNode } from 'react'

import { RemoveOverrideButton } from '@/features/admin/components/RemoveOverrideButton'
import { IntegrationsCell, RunCell } from '@/features/admin/components/RunCell'
import {
  Card,
  CardHead,
  Empty,
  Pill,
  statusTone,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { fmtDate, fmtDateTime, fmtRelative, fmtUsd, titleCase } from '@/features/admin/lib/format'
import type { UserDetail } from '@/features/admin/lib/types'

export function Brands({ d }: { d: UserDetail }): ReactNode {
  return (
    <Card>
      <CardHead title={`Brands (${d.brands.length})`} />
      {d.brands.length === 0 ? (
        <Empty>No brands yet. This user signed up but never finished onboarding.</Empty>
      ) : (
        <div className="-mx-3 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr>
                <th className={th}>Brand</th>
                <th className={th}>Latest analysis</th>
                <th className={thNum}>Score</th>
                <th className={thNum}>Runs 30d</th>
                <th className={thNum}>AI spend 30d</th>
                <th className={th}>Integrations</th>
              </tr>
            </thead>
            <tbody>
              {d.brands.map(b => (
                <tr key={b.slug} className={tr}>
                  <td className={`${td} max-w-[240px]`}>
                    <div className="truncate font-medium">{b.name || b.slug}</div>
                    <div className="text-ink-3 truncate text-[12px]">{b.url}</div>
                  </td>
                  <td className={td}>
                    <RunCell run={b.latest_run} />
                  </td>
                  <td className={tdNum}>
                    {b.latest_run?.score != null ? Math.round(b.latest_run.score) : '–'}
                  </td>
                  <td className={tdNum}>{b.runs_30d}</td>
                  <td className={tdNum}>{fmtUsd(b.spend_30d)}</td>
                  <td className={td}>
                    <IntegrationsCell providers={b.integrations} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

export function Overrides({ d }: { d: UserDetail }): ReactNode {
  if (d.overrides.length === 0) return null
  return (
    <div className="divide-line-soft border-line mb-3 divide-y rounded-md border">
      {d.overrides.map(o => (
        <div
          key={o.limit_key}
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[13px]"
        >
          <div className="min-w-0">
            <span className="font-medium">{o.label}</span>
            <span className="text-ink-3 mx-1.5">→</span>
            <span className="font-bold tabular-nums">
              {o.value === 0 && o.limit_key !== 'max_prompts' ? 'Unlimited' : o.value}
            </span>
            {!o.is_active ? (
              <span className="ml-2">
                <Pill tone="neutral">Expired</Pill>
              </span>
            ) : null}
            <div className="text-ink-3 truncate text-[12px]">
              “{o.reason}” · {o.created_by} · {fmtDate(o.updated_at)}
              {o.expires_at ? ` · expires ${fmtDate(o.expires_at)}` : ''}
            </div>
          </div>
          <RemoveOverrideButton email={d.profile.email} limitKey={o.limit_key} label={o.label} />
        </div>
      ))}
    </div>
  )
}

export function Invoices({ d }: { d: UserDetail }): ReactNode {
  return (
    <Card>
      <CardHead title="Payments" />
      {d.invoices.length === 0 ? (
        <Empty>No payments recorded.</Empty>
      ) : (
        <ul className="divide-line-soft divide-y">
          {d.invoices.map((inv, i) => (
            <li
              key={`${inv.created_at}-${i}`}
              className="flex items-center justify-between gap-2 py-1.5 text-[13px]"
            >
              <span className="text-ink-2">{fmtDate(inv.created_at)}</span>
              <span className="flex items-center gap-2">
                <span className="font-semibold tabular-nums">
                  {inv.amount} {inv.currency.toUpperCase()}
                </span>
                <Pill tone={statusTone(inv.status)}>{titleCase(inv.status)}</Pill>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function Team({ d }: { d: UserDetail }): ReactNode {
  if (d.profile.account_type !== 'agency') return null
  return (
    <Card>
      <CardHead title={`Agency team (${d.team.length})`} />
      {d.team.length === 0 ? (
        <Empty>No teammates invited.</Empty>
      ) : (
        <ul className="divide-line-soft divide-y">
          {d.team.map(m => (
            <li
              key={m.email}
              className="flex items-center justify-between gap-2 py-1.5 text-[13px]"
            >
              <span className="min-w-0 truncate">{m.email}</span>
              <span className="flex flex-none gap-1.5">
                <Pill>{titleCase(m.role)}</Pill>
                <Pill tone={m.status === 'active' ? 'good' : 'warn'}>{titleCase(m.status)}</Pill>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function Timeline({ d }: { d: UserDetail }): ReactNode {
  return (
    <Card>
      <CardHead title="Activity" />
      {d.timeline.length === 0 ? (
        <Empty>No activity recorded.</Empty>
      ) : (
        <ol className="space-y-0">
          {d.timeline.map((e, i) => (
            <li
              key={`${e.at}-${i}`}
              className="border-line-soft flex gap-3 border-t py-1.5 text-[13px] first:border-t-0"
            >
              <span className="text-ink-3 w-[108px] flex-none tabular-nums">
                {fmtDateTime(e.at)}
              </span>
              <span className="text-ink min-w-0">{e.text}</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}

export function BlockedActions({ d }: { d: UserDetail }): ReactNode {
  return (
    <Card>
      <CardHead
        title="Blocked by limits"
        action={d.blocks.length ? `Last ${d.blocks.length}` : undefined}
      />
      {d.blocks.length === 0 ? (
        <Empty>Never blocked by a plan limit or the AI budget.</Empty>
      ) : (
        <ul className="divide-line-soft divide-y">
          {d.blocks.map((b, i) => (
            <li key={`${b.created_at}-${i}`} className="py-2 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink font-medium">{b.label}</span>
                <span className="text-ink-3 text-[12px] whitespace-nowrap">
                  {fmtRelative(b.created_at)}
                </span>
              </div>
              {b.message ? (
                <p className="text-ink-2 mt-0.5 line-clamp-2 text-[12px]">{b.message}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function DripHistory({ d }: { d: UserDetail }): ReactNode {
  const drip = d.drip
  return (
    <Card>
      <CardHead
        title="Pricing emails"
        action={
          drip
            ? `${Math.min(drip.current_step, drip.total_steps)} of ${drip.total_steps} sent`
            : undefined
        }
      />
      {!drip ? (
        <Empty>Not in the pricing email sequence.</Empty>
      ) : (
        <>
          {drip.suppressed ? (
            <p className="text-ink-2 mb-1.5 text-[12px]">
              Stopped: {titleCase(drip.suppressed_reason || 'unknown')}
            </p>
          ) : null}
          {drip.sends.length === 0 ? (
            <Empty>Joined {fmtRelative(drip.entered_at)}; nothing sent yet.</Empty>
          ) : (
            <ul className="divide-line-soft divide-y">
              {drip.sends.map((s, i) => (
                <li key={`${s.sent_at}-${i}`} className="py-2 text-[13px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate">
                      <span className="font-medium">Email {s.step}</span>{' '}
                      <span className="text-ink-2">{s.subject}</span>
                    </span>
                    {s.success ? (
                      <span className="text-ink-3 text-[12px] whitespace-nowrap">
                        {fmtRelative(s.sent_at)}
                      </span>
                    ) : (
                      <Pill tone="bad">Failed</Pill>
                    )}
                  </div>
                  {!s.success && s.error ? (
                    <p className="text-ink-2 mt-0.5 line-clamp-2 text-[12px]">{s.error}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Card>
  )
}

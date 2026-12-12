import type { ReactNode } from 'react'

import { Pill, Stat, StatStrip } from '@/features/admin/components/ui'
import { fmtGbp, fmtRelative } from '@/features/admin/lib/format'
import type { CustomerHealth, UserDetail } from '@/features/admin/lib/types'

const HEALTH: Record<CustomerHealth, { label: string; ink: string }> = {
  healthy: { label: 'Healthy', ink: 'text-success' },
  new: { label: 'New', ink: 'text-primary-ink' },
  at_risk: { label: 'At risk', ink: 'text-warning' },
  churned: { label: 'Churned', ink: 'text-danger' },
}

/** Why the account is flagged, spelled out (the summary tile only has room for a hint). */
export function HealthReasons({ d }: { d: UserDetail }): ReactNode {
  const { status, reasons } = d.insights.health
  if (!reasons.length) return null
  return (
    <div className="bg-warning-soft text-warning flex flex-wrap items-center gap-2 rounded-[18px] px-4 py-3 text-[13px]">
      <span className="font-semibold">{HEALTH[status].label}:</span>
      {reasons.map(r => (
        <Pill key={r} tone="warn">
          {r}
        </Pill>
      ))}
    </div>
  )
}

/** The five-second read: value, activity, health and setup, before any detail. */
export function SummaryStrip({ d }: { d: UserDetail }): ReactNode {
  const s = d.subscription
  const setup = d.insights.setup_summary
  const reasons = d.insights.health.reasons
  const h = HEALTH[d.insights.health.status]
  return (
    <StatStrip cols="sm:grid-cols-2 xl:grid-cols-4">
      <Stat
        label="Plan"
        value={s ? s.plan_label : 'No plan'}
        sub={
          s?.price_gbp && s.is_active ? `${fmtGbp(s.price_gbp)} / month` : s ? 'Not paying' : '–'
        }
      />
      <Stat label="Last active" value={fmtRelative(d.profile.last_active_at)} />
      <Stat
        label="Health"
        value={<span className={h.ink}>{h.label}</span>}
        sub={
          reasons.length
            ? `${reasons.length} warning${reasons.length > 1 ? 's' : ''} below`
            : 'Nothing flagged'
        }
      />
      <Stat
        label="Getting started"
        value={setup ? `${setup.done} of ${setup.total}` : '–'}
        sub={setup ? 'Best brand' : 'No brands yet'}
      />
    </StatStrip>
  )
}

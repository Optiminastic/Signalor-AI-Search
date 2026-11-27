import type { ReactNode } from 'react'

import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell } from '@/features/catalyst/components/StatCell'
import {
  formatValue,
  type OutcomeSummary,
  type Total,
} from '@/features/catalyst/signals/signals-view-model'

const REPORTED = (
  <span className="rounded bg-[var(--cat-hover)] px-1.5 py-px text-[11px] font-medium text-[var(--cat-ink-2)]">
    reported
  </span>
)

/** A total, or "-" when no action measured it. */
const shown = (t: Total, money = false): string => (t.measured ? formatValue(t.value, money) : '-')

interface CellSpec {
  label: string
  help: string
  value: string
  footer: ReactNode
}

function cells(s: OutcomeSummary, countLabel: string): CellSpec[] {
  return [
    {
      label: countLabel,
      help: 'Everything Signalor or your team did in this period: backlinks, fixes, content and Plan deliverables.',
      value: formatValue(s.actions),
      footer: 'last 90 days',
    },
    {
      label: 'Clicks from our links',
      help: 'Clicks on links Signalor placed for you. Every link carries a tag, so each click is credited to the exact backlink.',
      value: shown(s.clicks),
      footer: 'tagged backlinks',
    },
    {
      label: 'Visits',
      help: 'Visits that came from an action: tagged backlink clicks plus AI-referred visits to pages an action changed.',
      value: shown(s.visits),
      footer: 'from actions',
    },
    {
      label: 'Orders',
      help: 'Orders placed during those visits, as reported by your site.',
      value: shown(s.orders),
      footer: 'from those visits',
    },
    {
      label: 'Revenue',
      help: 'Order value reported by the tracker on your site. Becomes verified once order webhooks are connected.',
      value: shown(s.revenue, true),
      footer: REPORTED,
    },
  ]
}

interface OutcomeSummaryStripProps {
  summary: OutcomeSummary
  /** First cell's label: "Actions taken" or "Backlinks placed". */
  countLabel?: string
}

/** One card, five cells: how many actions, then what they sent. */
export function OutcomeSummaryStrip({
  summary,
  countLabel = 'Actions taken',
}: OutcomeSummaryStripProps): JSX.Element {
  return (
    <section
      aria-label="Outcome totals"
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-3 sm:divide-x xl:grid-cols-5`}
    >
      {cells(summary, countLabel).map(c => (
        <StatCell key={c.label} {...c} />
      ))}
    </section>
  )
}

import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell as Cell } from '@/features/catalyst/components/StatCell'
import type { LagSummary } from '@/features/catalyst/plan/plan-forecast'
import type { PillarLags } from '@/features/catalyst/plan/plan-types'

const CELLS: { group: keyof PillarLags; label: string; help: string }[] = [
  {
    group: 'techSchema',
    label: 'Tech & Schema Lag',
    help: 'Median days from sharing a technical or schema fix to the client’s developers deploying it.',
  },
  {
    group: 'content',
    label: 'Content Lag',
    help: 'Median days from sharing content to the client approving and publishing it.',
  },
  {
    group: 'offPage',
    label: 'Off-Page Lag',
    help: 'Median days from agreeing an outreach angle to the placement going live.',
  },
]
const CHIP = 'rounded px-1.5 py-px text-[11px] font-medium'

interface LagStripProps {
  summary: LagSummary
  awaiting: number
  /** Filters the table to deliverables awaiting the client. */
  onAwaitingClick: () => void
  simulating: boolean
}

function lagFooter(isEstimate: boolean, simulating: boolean): JSX.Element {
  if (simulating)
    return (
      <span className={`${CHIP} bg-[#e0ecff] text-[#1d4ed8] dark:bg-[#18233b] dark:text-[#93c5fd]`}>
        simulated
      </span>
    )
  if (isEstimate)
    return (
      <span className={`${CHIP} bg-[var(--cat-hover)] text-[var(--cat-ink-2)]`}>
        default estimate
      </span>
    )
  return <>median client turnaround</>
}

function AwaitingCell({
  awaiting,
  onClick,
}: {
  awaiting: number
  onClick: () => void
}): JSX.Element {
  return (
    <Cell
      label="Awaiting Client"
      help="Deliverables shared with the client that aren’t live yet. Click to filter the table to them."
      value={`${awaiting} ${awaiting === 1 ? 'item' : 'items'}`}
      onClick={onClick}
      footer={
        <span
          className={`${CHIP} bg-[#fef3c7] text-[#92400e] dark:bg-[#2b2210] dark:text-[#fbbf24]`}
        >
          click to filter
        </span>
      }
    />
  )
}

/** One card, four cells: the lag per pillar and how many deliverables wait on the client. */
export function LagStrip({
  summary,
  awaiting,
  onAwaitingClick,
  simulating,
}: LagStripProps): JSX.Element {
  return (
    <section
      aria-label="Client turnaround"
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-2 sm:divide-x xl:grid-cols-4`}
    >
      {CELLS.map(c => (
        <Cell
          key={c.group}
          label={c.label}
          help={c.help}
          value={`${summary.lags[c.group]}d`}
          footer={lagFooter(summary.isEstimate[c.group], simulating)}
        />
      ))}
      <AwaitingCell awaiting={awaiting} onClick={onAwaitingClick} />
    </section>
  )
}

import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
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

interface CellProps {
  label: string
  help: string
  value: string
  footer: JSX.Element
  /** Makes the number and footer a button (the info tip is a button of its own). */
  onClick?: () => void
}

function Cell({ label, help, value, footer, onClick }: CellProps): JSX.Element {
  const body = (
    <>
      <span className="block text-[24px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {value}
      </span>
      <span className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[var(--cat-ink-3)]">
        {footer}
      </span>
    </>
  )
  return (
    <div className="flex min-w-0 flex-col gap-1.5 px-4 py-3.5">
      <p className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--cat-ink-2)]">
        {label}
        <InfoTip text={help} />
      </p>
      {onClick ? (
        <button type="button" onClick={onClick} className="w-fit text-left hover:opacity-80">
          {body}
        </button>
      ) : (
        <div>{body}</div>
      )}
    </div>
  )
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

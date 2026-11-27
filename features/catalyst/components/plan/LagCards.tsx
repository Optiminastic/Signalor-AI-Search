import type { LagSummary } from '@/features/catalyst/plan/plan-forecast'
import type { PillarLags } from '@/features/catalyst/plan/plan-types'

const CARD = 'flex min-w-0 flex-col rounded-2xl border bg-[var(--cat-card)] px-4 py-3.5'
const LAG_CARDS: { group: keyof PillarLags; label: string; caption: string }[] = [
  { group: 'techSchema', label: 'Tech & Schema Lag', caption: 'Median client dev turnaround' },
  { group: 'content', label: 'Content Lag', caption: 'Median approval & publish' },
  { group: 'offPage', label: 'Off-Page Lag', caption: 'Median outreach placement' },
]

interface LagCardsProps {
  summary: LagSummary
  /** Deliverables shared but not yet live. */
  awaiting: number
  /** Filters the table to deliverables awaiting the client. */
  onAwaitingClick: () => void
}

function LagCard({
  label,
  days,
  caption,
  isEstimate,
}: {
  label: string
  days: number
  caption: string
  isEstimate: boolean
}): JSX.Element {
  return (
    <div className={`${CARD} border-[var(--cat-card-border)]`}>
      <p className="text-[12.5px] text-[var(--cat-ink-2)]">{label}</p>
      <p className="mt-1.5 text-[26px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {days}d
      </p>
      <p className="mt-2 text-[11.5px] text-[var(--cat-ink-3)]">
        {caption}
        {isEstimate && (
          <span className="ml-1.5 rounded bg-[var(--cat-hover)] px-1 py-px text-[10.5px]">
            estimate
          </span>
        )}
      </p>
    </div>
  )
}

/** Median client turnaround per lag group, plus how many deliverables wait on the client. */
export function LagCards({ summary, awaiting, onAwaitingClick }: LagCardsProps): JSX.Element {
  return (
    <section aria-labelledby="plan-lag-heading" className="flex flex-col gap-2.5">
      <h2
        id="plan-lag-heading"
        className="text-[11px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase"
      >
        Client turnaround lag (median)
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {LAG_CARDS.map(c => (
          <LagCard
            key={c.group}
            label={c.label}
            days={summary.lags[c.group]}
            caption={c.caption}
            isEstimate={summary.isEstimate[c.group]}
          />
        ))}
        <button
          type="button"
          onClick={onAwaitingClick}
          className={`${CARD} border-[#f5c76b] bg-[#fffbeb] text-left transition-colors hover:border-[#f59e0b] dark:border-[#7a5a14] dark:bg-[#1f1a0d]`}
        >
          <p className="flex items-center justify-between text-[12.5px] text-[var(--cat-ink-2)]">
            Awaiting Client
            <span aria-hidden className="size-2 rounded-full bg-[#f59e0b]" />
          </p>
          <p className="mt-1.5 text-[26px] leading-none font-semibold tracking-tight text-[#b45309] tabular-nums dark:text-[#fbbf24]">
            {awaiting} {awaiting === 1 ? 'item' : 'items'}
          </p>
          <p className="mt-2 text-[11.5px] text-[#b45309] dark:text-[#fbbf24]">
            Click to filter pending →
          </p>
        </button>
      </div>
    </section>
  )
}

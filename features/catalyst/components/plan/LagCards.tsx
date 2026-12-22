'use client'

import type { LagSummary } from '@/features/catalyst/plan/plan-forecast'
import type { PillarLags } from '@/features/catalyst/plan/plan-types'

const CARD =
  'flex flex-col gap-0.5 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 py-3'

const LAGS: { key: keyof PillarLags; label: string; help: string }[] = [
  { key: 'techSchema', label: 'Tech & Schema Lag', help: 'Median client dev turnaround' },
  { key: 'content', label: 'Content Approval Lag', help: 'Median sign-off & publish' },
  { key: 'offPage', label: 'Off-Page Placement Lag', help: 'Median editorial live time' },
]

interface LagCardsProps {
  summary: LagSummary
  /** The lags are the simulator's, not the brand's measured or default ones. */
  simulated: boolean
  awaiting: number
  onShowAwaiting: () => void
}

function note(summary: LagSummary, key: keyof PillarLags, simulated: boolean): string {
  if (simulated) return 'Simulated'
  return summary.isEstimate[key] ? 'Default until items are delivered' : 'Measured'
}

/** Client turnaround per lag group, plus how many deliverables wait on the client. */
export function LagCards({
  summary,
  simulated,
  awaiting,
  onShowAwaiting,
}: LagCardsProps): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {LAGS.map(l => (
        <div key={l.key} className={CARD}>
          <span className="text-[12px] font-medium text-[var(--cat-ink-3)]">{l.label}</span>
          <span className="text-[22px] font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
            {summary.lags[l.key]}d
          </span>
          <span className="text-[11.5px] text-[var(--cat-ink-3)]">
            {l.help} · {note(summary, l.key, simulated)}
          </span>
        </div>
      ))}
      <button
        type="button"
        onClick={onShowAwaiting}
        className={`${CARD} text-left transition-colors hover:bg-[var(--cat-hover)]`}
      >
        <span className="text-[12px] font-medium text-[var(--cat-ink-3)]">Awaiting Client</span>
        <span className="text-[22px] font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {awaiting} {awaiting === 1 ? 'item' : 'items'}
        </span>
        <span className="text-[11.5px] text-[#c13b2f] dark:text-[#ef6a5e]">
          Click to filter pending →
        </span>
      </button>
    </div>
  )
}

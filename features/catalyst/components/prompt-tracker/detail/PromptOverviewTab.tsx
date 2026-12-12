'use client'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { BrandStandingCard } from '@/features/catalyst/components/prompt-tracker/detail/BrandStandingCard'
import { Panel, RateBar } from '@/features/catalyst/components/prompt-tracker/detail/DetailBits'
import { BRAND, GREEN } from '@/features/catalyst/constants'
import type {
  BrandStanding,
  EngineStats,
  PromptTotals,
} from '@/features/catalyst/prompt-detail-analytics'
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { scoreColor } from '@/features/catalyst/visibility-data'

/** Headline score with its tick meter. */
function ScoreBlock({ item }: { item: TrackedPrompt }): JSX.Element {
  return (
    <div className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-3.5">
      <div className="flex items-baseline gap-2">
        <span
          className="text-[26px] font-bold tracking-tight tabular-nums"
          style={{ color: scoreColor(item.score) }}
        >
          {item.score}
        </span>
        <span className="text-[12px] text-[var(--cat-ink-3)]">/100 prompt score</span>
      </div>
      <div className="mt-2.5">
        <TickBar value={item.score} ticks={32} showValue={false} />
      </div>
    </div>
  )
}

/** Compact per-engine status strip — the current standing at a glance. */
function EngineStrip({ engines }: { engines: EngineStats[] }): JSX.Element {
  return (
    <ul className="space-y-2.5">
      {engines.map(stats => (
        <li key={stats.engine} className="flex items-center gap-2.5">
          <EngineLogo name={stats.engineLabel} size={18} />
          <span className="w-20 shrink-0 truncate text-[12px] text-[var(--cat-ink-2)]">
            {stats.engineLabel}
          </span>
          <span className="flex-1">
            <RateBar value={stats.citationRate} color={stats.citationRate > 0 ? GREEN : BRAND} />
          </span>
          <span className="w-16 shrink-0 text-right text-[11px] text-[var(--cat-ink-3)] tabular-nums">
            {stats.citationRate}% cited
          </span>
        </li>
      ))}
    </ul>
  )
}

interface PromptOverviewTabProps {
  item: TrackedPrompt
  totals: PromptTotals
  standing: BrandStanding
  engines: EngineStats[]
}

export function PromptOverviewTab({
  item,
  totals,
  standing,
  engines,
}: PromptOverviewTabProps): JSX.Element {
  return (
    <div className="space-y-4">
      <BrandStandingCard standing={standing} totals={totals} />
      <ScoreBlock item={item} />
      {engines.length > 0 && (
        <Panel
          title="Engine standing"
          aside={
            <span className="text-[11px] text-[var(--cat-ink-3)] tabular-nums">
              {totals.citedRuns}/{totals.runs} runs cited you
            </span>
          }
        >
          <EngineStrip engines={engines} />
        </Panel>
      )}
    </div>
  )
}

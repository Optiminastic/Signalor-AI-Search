'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { EngineBars } from '@/features/catalyst/components/overview/EngineBars'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { OverviewStat } from '@/features/catalyst/components/overview/OverviewStat'
import { EnginesSkeleton } from '@/features/catalyst/components/overview/skeletons/EnginesSkeleton'
import { engineLabel } from '@/features/catalyst/engine-logos'
import { engineSummary, type EngineEntry } from '@/features/catalyst/overview-engines'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useReveal } from '@/hooks/useReveal'

const HELP =
  'The share of each AI engine’s responses that name you, in your latest analysis. Each row is an engine, with the bar filled to your share. #1 means no tracked competitor is named more often on that engine.'
const UP = 'text-[#15803d] dark:text-[#4ade80]'
const DOWN = 'text-[#c13b2f] dark:text-[#f87171]'

function changeText(change: number | null): string {
  if (change === null) return '-'
  if (change === 0) return '0 pts'
  return `${change > 0 ? '+' : '-'}${Math.abs(change)} pts`
}

function changeTone(change: number | null): string | undefined {
  if (change === null || change === 0) return undefined
  return change > 0 ? UP : DOWN
}

/** The three numbers along the bottom. */
function BottomStats({ engines }: { engines: EngineEntry[] }): JSX.Element {
  const { best, change, averageRank } = engineSummary(engines)
  return (
    <div className="grid grid-cols-3 gap-4 border-t border-[var(--cat-card-border)] pt-4">
      <OverviewStat
        value={best ? `${best.value}%` : '-'}
        caption={best ? `Best: ${engineLabel(best.engine)}` : 'Best engine'}
      />
      <OverviewStat
        value={changeText(change)}
        caption="vs last analysis"
        tone={changeTone(change)}
      />
      <OverviewStat value={averageRank === null ? '-' : `#${averageRank}`} caption="Average rank" />
    </div>
  )
}

/** Your visibility on each AI engine: one bar per engine and three headline numbers. */
export function EngineVisibilityCard({ trend }: { trend: CompetitorTrend }): JSX.Element {
  const reveal = useReveal<HTMLElement>('engines', !trend.isLoading && trend.engines.length > 0)
  return (
    <section
      {...reveal}
      aria-labelledby="overview-engines-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <h2
        id="overview-engines-heading"
        className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
      >
        Visibility by engine
        <InfoTip text={HELP} />
      </h2>
      <DataState
        isLoading={trend.isLoading}
        skeleton={<EnginesSkeleton />}
        isError={trend.isError}
        isEmpty={trend.engines.length === 0}
        emptyTitle="No engine results yet"
        emptyHint="Engine results appear after your first analysis."
      >
        <EngineBars engines={trend.engines} />
        <BottomStats engines={trend.engines} />
      </DataState>
    </section>
  )
}

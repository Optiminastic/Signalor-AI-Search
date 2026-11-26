'use client'

import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { EngineDonut } from '@/features/catalyst/components/overview/EngineDonut'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { OverviewStat } from '@/features/catalyst/components/overview/OverviewStat'
import { engineColor } from '@/features/catalyst/constants'
import { engineLabel } from '@/features/catalyst/engine-logos'
import { engineSummary, type EngineEntry } from '@/features/catalyst/overview-engines'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'

const HELP =
  'The share of each AI engine’s answers that name you, in your latest analysis. The ring is split by engine, larger where you are named more. Rank is your place among the brands you track on that engine.'
const UP = 'text-[#15803d] dark:text-[#4ade80]'
const DOWN = 'text-[#c13b2f] dark:text-[#f87171]'

interface LegendProps {
  engines: EngineEntry[]
  active: number | null
  onActive: (index: number | null) => void
}

/** The engines beside the ring: colour, logo, name and your visibility there. */
function Legend({ engines, active, onActive }: LegendProps): JSX.Element {
  return (
    <ul className="flex w-full min-w-0 flex-1 flex-col gap-2" onPointerLeave={() => onActive(null)}>
      {engines.map((e, i) => (
        <li
          key={e.engine}
          onPointerEnter={() => onActive(i)}
          className={`flex items-center gap-2 text-[13px] transition-opacity ${active !== null && active !== i ? 'opacity-40' : ''}`}
        >
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full"
            style={{ background: engineColor(i) }}
          />
          <EngineLogo name={e.engine} size={14} />
          <span className="min-w-0 flex-1 truncate text-[var(--cat-ink-2)]">
            {engineLabel(e.engine)}
          </span>
          <span className="font-semibold text-[var(--cat-ink)] tabular-nums">{e.value}%</span>
        </li>
      ))}
    </ul>
  )
}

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

/** Your visibility on each AI engine: a ring split by engine, its legend, and three headline numbers. */
export function EngineVisibilityCard({ trend }: { trend: CompetitorTrend }): JSX.Element {
  const [active, setActive] = useState<number | null>(null)
  const { average } = engineSummary(trend.engines)
  return (
    <section
      aria-labelledby="overview-engines-heading"
      className="flex min-w-0 flex-col gap-5 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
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
        isError={trend.isError}
        isEmpty={trend.engines.length === 0}
        emptyTitle="No engine results yet"
        emptyHint="Engine results appear after your first analysis."
      >
        <div className="flex flex-1 flex-col items-center gap-6 sm:flex-row">
          <EngineDonut
            engines={trend.engines}
            average={average}
            active={active}
            onActive={setActive}
          />
          <Legend engines={trend.engines} active={active} onActive={setActive} />
        </div>
        <BottomStats engines={trend.engines} />
      </DataState>
    </section>
  )
}

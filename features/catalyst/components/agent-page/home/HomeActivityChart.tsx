'use client'

import { TrendArea } from '@/features/catalyst/components/agent-page/charts/TrendArea'
import {
  outcomeCounts,
  type OutcomeCounts,
} from '@/features/catalyst/components/agent-page/home/home-model'
import {
  activityByDay,
  coveredDays,
} from '@/features/catalyst/components/agent-page/overview/overview-model'
import { BRAND, GREEN, YELLOW } from '@/features/catalyst/constants'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'
import { Zap } from '@/lib/icons'

interface HomeActivityChartProps {
  entries: ActivityEntry[]
  /** True when older activity exists that has not been loaded. */
  hasMore: boolean
  today: string
  onOpenActivity: () => void
}

const DAYS = 14
/** Under this many days a line says nothing, so the chart waits for more history. */
const MIN_DAYS = 3

interface FigureProps {
  label: string
  value: number
  color: string
}

function Figure({ label, value, color }: FigureProps): JSX.Element {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[12px] text-[var(--cat-ink-2)]">
        <span aria-hidden className="h-3 w-[3px] rounded-sm" style={{ background: color }} />
        {label}
      </p>
      <p className="mt-1 text-[22px] leading-none font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {value}
      </p>
    </div>
  )
}

function Figures({ counts }: { counts: OutcomeCounts }): JSX.Element {
  return (
    <div className="flex shrink-0 gap-6 sm:w-36 sm:flex-col sm:gap-4">
      <Figure label="Actions" value={counts.all} color={BRAND} />
      <Figure label="Went through" value={counts.succeeded} color={GREEN} />
      <Figure label="Need a look" value={counts.troubled} color={YELLOW} />
    </div>
  )
}

/**
 * What the Agent has been doing, on the home screen: how many actions it took, how
 * many went through and how many need a look, beside a line of its activity per day.
 * Never claims more days than the loaded activity covers.
 */
export function HomeActivityChart(props: HomeActivityChartProps): JSX.Element | null {
  const { entries, hasMore, today, onOpenActivity } = props
  const shown = coveredDays({ entries, hasMore, today, most: DAYS })
  if (entries.length === 0 || shown < MIN_DAYS) return null
  const days = activityByDay(entries, today, shown)
  return (
    <section className="rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)]">
      <header className="flex items-center gap-2 border-b border-[var(--cat-border)] px-4 py-3">
        <Zap size={15} aria-hidden="true" className="text-primary" />
        <h2 className="flex-1 text-[13.5px] font-semibold text-[var(--cat-ink)]">Agent activity</h2>
        <button
          type="button"
          onClick={onOpenActivity}
          className="rounded-md px-1.5 py-0.5 text-[12px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
        >
          Last {days.length} days
        </button>
      </header>
      <div className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center">
        <Figures counts={outcomeCounts(entries, days[0].day)} />
        <div className="min-w-0 flex-1">
          <TrendArea days={days} color={BRAND} />
        </div>
      </div>
    </section>
  )
}

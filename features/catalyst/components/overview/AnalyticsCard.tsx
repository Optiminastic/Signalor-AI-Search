'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { StackedBarChart } from '@/features/catalyst/components/overview/StackedBarChart'
import { TrendLegend } from '@/features/catalyst/components/overview/TrendLegend'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useElementWidth } from '@/hooks/useElementWidth'

const TITLE = 'Visibility vs competitors'
const CHART_HEIGHT = 300
const MIN_WIDTH = 300

function Heading({ trend }: { trend: CompetitorTrend }): JSX.Element {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h2
          id="overview-analytics-heading"
          className="text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          {TITLE}
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          How often AI names each brand, per analysis
        </p>
      </div>
      <TrendLegend series={trend.series} />
    </div>
  )
}

/** One stacked bar per analysis: you and your competitors, each segment their visibility. */
export function AnalyticsCard({ trend }: { trend: CompetitorTrend }): JSX.Element {
  const [box, width] = useElementWidth<HTMLElement>()
  return (
    <section
      ref={box}
      aria-labelledby="overview-analytics-heading"
      className="flex flex-col gap-5 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading trend={trend} />
      <DataState
        isLoading={trend.isLoading || width === 0}
        isError={trend.isError}
        isEmpty={trend.analyses === 0}
        emptyTitle="No analysis yet"
        emptyHint="Run your first analysis to see how you compare."
      >
        <StackedBarChart
          series={trend.series}
          labels={trend.labels}
          width={Math.max(MIN_WIDTH, width)}
          height={CHART_HEIGHT}
          max={trend.yMax}
          label={TITLE}
        />
      </DataState>
    </section>
  )
}

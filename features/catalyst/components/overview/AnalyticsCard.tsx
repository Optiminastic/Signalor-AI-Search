'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { StackedBarChart } from '@/features/catalyst/components/overview/StackedBarChart'
import { TrendLegend } from '@/features/catalyst/components/overview/TrendLegend'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useElementSize } from '@/hooks/useElementSize'

const TITLE = 'Visibility vs competitors'
/** The chart never gets shorter than this; it grows to fill the card beside the leaderboard. */
const MIN_CHART_HEIGHT = 300

function Heading({ trend }: { trend: CompetitorTrend }): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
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
  // The chart fills this box; it's drawn absolutely so it never sizes the box itself.
  const [box, size] = useElementSize<HTMLDivElement>()
  return (
    <section
      aria-labelledby="overview-analytics-heading"
      className="flex flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading trend={trend} />
      <div ref={box} className="relative flex-1" style={{ minHeight: MIN_CHART_HEIGHT }}>
        <div className="absolute inset-0">
          <DataState
            isLoading={trend.isLoading || size.width === 0}
            isError={trend.isError}
            isEmpty={trend.analyses === 0}
            emptyTitle="No analysis yet"
            emptyHint="Run your first analysis to see how you compare."
          >
            <StackedBarChart
              series={trend.series}
              labels={trend.labels}
              width={size.width}
              height={Math.max(MIN_CHART_HEIGHT, size.height)}
              max={trend.yMax}
              label={TITLE}
            />
          </DataState>
        </div>
      </div>
    </section>
  )
}

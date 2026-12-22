'use client'

import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { StackedBarChart } from '@/features/catalyst/components/overview/StackedBarChart'
import { TrendLegend } from '@/features/catalyst/components/overview/TrendLegend'
import { TrendLineChart } from '@/features/catalyst/components/overview/TrendLineChart'
import { niceMax } from '@/features/catalyst/overview-metrics'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useElementSize } from '@/hooks/useElementSize'

const TITLE = 'Visibility vs competitors'
/**
 * The chart's floor. The leaderboard beside it sets the row's height and the chart
 * fills whatever that leaves, so neither card ends with empty space.
 */
const MIN_CHART_HEIGHT = 200

type ChartView = 'bars' | 'lines'
const VIEWS: { value: ChartView; label: string }[] = [
  { value: 'bars', label: 'Bars' },
  { value: 'lines', label: 'Lines' },
]

interface HeadingProps {
  trend: CompetitorTrend
  view: ChartView
  onView: (view: ChartView) => void
}

function Heading({ trend, view, onView }: HeadingProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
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
        <Segmented options={VIEWS} value={view} onChange={onView} label="Chart type" />
      </div>
      <TrendLegend series={trend.series} />
    </div>
  )
}

/** One stacked bar per analysis: you and your competitors, each segment their visibility. */
export function AnalyticsCard({ trend }: { trend: CompetitorTrend }): JSX.Element {
  // The chart fills this box; it's drawn absolutely so it never sizes the box itself.
  const [box, size] = useElementSize<HTMLDivElement>()
  const [view, setView] = useState<ChartView>('bars')
  const chart = {
    series: trend.series,
    labels: trend.labels,
    width: size.width,
    height: Math.max(MIN_CHART_HEIGHT, size.height),
    label: TITLE,
  }
  return (
    <section
      aria-labelledby="overview-analytics-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading trend={trend} view={view} onView={setView} />
      <div ref={box} className="relative flex-1" style={{ minHeight: MIN_CHART_HEIGHT }}>
        <div className="absolute inset-0">
          <DataState
            isLoading={trend.isLoading || size.width === 0}
            isError={trend.isError}
            isEmpty={trend.analyses === 0}
            emptyTitle={trend.totalAnalyses > 0 ? 'No analysis in this period' : 'No analysis yet'}
            emptyHint={
              trend.totalAnalyses > 0
                ? 'Pick a longer range to see earlier analyses.'
                : 'Run your first analysis to see how you compare.'
            }
          >
            {view === 'bars' ? (
              <StackedBarChart {...chart} max={trend.yMax} />
            ) : (
              <TrendLineChart {...chart} max={niceMax(trend.series)} />
            )}
          </DataState>
        </div>
      </div>
    </section>
  )
}

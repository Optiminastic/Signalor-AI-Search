'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { MultiLineChart } from '@/features/catalyst/components/insights/MultiLineChart'
import { LatestRanking } from '@/features/catalyst/components/overview/LatestRanking'
import { TrendLegend } from '@/features/catalyst/components/overview/TrendLegend'
import { useCompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useElementWidth } from '@/hooks/useElementWidth'

const TITLE = 'Visibility vs competitors'
/** Chart height in px; the width follows the card so text stays at its real size. */
const CHART_HEIGHT = 260
/** The chart frame's padding and border, subtracted from the card's content width. */
const FRAME_INSET = 26

function TrendHeading(): JSX.Element {
  return (
    <div>
      <h2 id="overview-trend-heading" className="text-[15px] font-medium text-[var(--cat-ink)]">
        {TITLE}
      </h2>
      <p className="mt-1 text-[12.5px] text-[var(--cat-ink-3)]">
        Share of AI answers that name each brand, per analysis.
      </p>
    </div>
  )
}

/** How often AI names you and your top competitors, one point per analysis. */
export function CompetitorTrendCard(): JSX.Element {
  const trend = useCompetitorTrend()
  const [chartBox, boxWidth] = useElementWidth<HTMLElement>()
  const hasTrend = trend.analyses >= 2 && trend.series.length > 0
  return (
    <section
      ref={chartBox}
      aria-labelledby="overview-trend-heading"
      className="flex flex-col gap-5 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <TrendHeading />
      <DataState
        isLoading={trend.isLoading}
        isError={trend.isError}
        isEmpty={trend.latest.length === 0}
        emptyTitle="No analysis yet"
        emptyHint="Run your first analysis to see how you compare."
      >
        {hasTrend ? (
          <div className="flex flex-col gap-4">
            <TrendLegend series={trend.series} />
            <MultiLineChart
              series={trend.series}
              xLabels={trend.labels}
              height={CHART_HEIGHT}
              width={Math.max(320, boxWidth - FRAME_INSET)}
              yMax={trend.yMax}
              readout
              label={TITLE}
            />
          </div>
        ) : (
          <LatestRanking players={trend.latest} />
        )}
      </DataState>
    </section>
  )
}

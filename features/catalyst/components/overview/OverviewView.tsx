'use client'

import { useState } from 'react'

import { AnalyticsCard } from '@/features/catalyst/components/overview/AnalyticsCard'
import { CitationChangesCard } from '@/features/catalyst/components/overview/CitationChangesCard'
import { DomainAnalysisCard } from '@/features/catalyst/components/overview/DomainAnalysisCard'
import { EngineVisibilityCard } from '@/features/catalyst/components/overview/EngineVisibilityCard'
import { ErrorsCard } from '@/features/catalyst/components/overview/ErrorsCard'
import { ExportButton } from '@/features/catalyst/components/overview/ExportButton'
import { KpiStrip } from '@/features/catalyst/components/overview/KpiStrip'
import { LeaderboardCard } from '@/features/catalyst/components/overview/LeaderboardCard'
import { OverviewHeader } from '@/features/catalyst/components/overview/OverviewHeader'
import { PillarRingsCard } from '@/features/catalyst/components/overview/PillarRingsCard'
import { PromptPerformanceCard } from '@/features/catalyst/components/overview/PromptPerformanceCard'
import { ReanalyzeButton } from '@/features/catalyst/components/overview/ReanalyzeButton'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { SentimentCard } from '@/features/catalyst/components/overview/SentimentCard'
import { DEFAULT_RANGE_DAYS, RANGE_OPTIONS } from '@/features/catalyst/overview-range'
import type { PillarScore } from '@/features/catalyst/overview-site-audit'
import { useActiveProject } from '@/hooks/useActiveProject'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useOverviewData } from '@/hooks/useOverviewData'
import type { Kpi } from '@/hooks/useOverviewKpis'
import { useSiteErrors, type SiteErrorsState } from '@/hooks/useSiteErrors'
import { CalendarDays } from '@/lib/icons'

const DATE = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
/** Analyses the competitor bar chart needs before it shows; the pillar rings stand in until then. */
const MIN_CHART_ANALYSES = 7

interface ToolbarProps {
  range: number
  onRange: (range: number) => void
  kpis: Kpi[]
  trend: CompetitorTrend
  brand: string
}

function Toolbar({ range, onRange, kpis, trend, brand }: ToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Segmented
        options={[...RANGE_OPTIONS]}
        value={range}
        onChange={onRange}
        label="Time range shown in the chart"
      />
      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1.5 text-[12.5px] text-[var(--cat-ink-3)] sm:inline-flex">
          <CalendarDays size={14} strokeWidth={2} />
          Compared with the previous analysis
        </span>
        <ExportButton kpis={kpis} series={trend.series} labels={trend.labels} brand={brand} />
        <ReanalyzeButton />
      </div>
    </div>
  )
}

/** Holds the chart row's place while the Site Audit loads, so nothing jumps. */
function ChartRowPlaceholder(): JSX.Element {
  return (
    <div
      aria-hidden
      className="h-[380px] animate-pulse rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] motion-reduce:animate-none"
    />
  )
}

interface ChartRowProps {
  slug: string | undefined
  trend: CompetitorTrend
  errors: SiteErrorsState
  pillars: PillarScore[]
}

/**
 * The competitor row. With MIN_CHART_ANALYSES analyses or more: the per-analysis chart
 * beside the leaderboard. Before that (too few bars for a trend), three cards: the GEO
 * pillars as rings, the leaderboard, and the site's issues. Runs without pillar scores
 * (made before the Site Audit) keep the chart.
 */
function ChartRow({ slug, trend, errors, pillars }: ChartRowProps): JSX.Element {
  const analyses = trend.labels.length
  if (analyses >= MIN_CHART_ANALYSES || pillars.length === 0) {
    return (
      <div className="grid gap-4 xl:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
        <AnalyticsCard trend={trend} />
        <LeaderboardCard trend={trend} />
      </div>
    )
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
      <PillarRingsCard
        pillars={pillars}
        analysesToChart={MIN_CHART_ANALYSES - analyses}
        slug={slug}
      />
      <LeaderboardCard trend={trend} />
      <ErrorsCard state={errors} />
    </div>
  )
}

/** Site errors sit last, full width, once the chart row no longer holds them. */
function errorsGoLast(data: ReturnType<typeof useOverviewData>): boolean {
  const charted = data.trend.labels.length >= MIN_CHART_ANALYSES || data.pillars.length === 0
  return data.layoutReady && charted
}

/** The chart row once the Site Audit has loaded; its placeholder until then. */
function ChartSection({ ready, row }: { ready: boolean; row: ChartRowProps }): JSX.Element {
  return ready ? <ChartRow {...row} /> : <ChartRowPlaceholder />
}

/** The Overview: header and toolbar, the five numbers, and the competitor chart. */
export function OverviewView(): JSX.Element {
  const [range, setRange] = useState<number>(DEFAULT_RANGE_DAYS)
  const { activeOrg, slug } = useActiveProject()
  const data = useOverviewData(range)
  const { kpis, trend, prompts, changes, sentiment, domains, pillars, lastAnalysed, isDemo } = data
  const siteErrorsState = useSiteErrors()
  const brand = activeOrg?.name ?? 'your brand'
  return (
    <>
      <OverviewHeader
        brand={brand}
        lastAnalysed={lastAnalysed ? DATE.format(new Date(lastAnalysed)) : undefined}
        badge={isDemo ? 'Sample data' : undefined}
        toolbar={
          <Toolbar range={range} onRange={setRange} kpis={kpis} trend={trend} brand={brand} />
        }
      />
      <KpiStrip kpis={kpis} />
      <ChartSection
        ready={data.layoutReady}
        row={{ slug, trend, pillars, errors: siteErrorsState }}
      />
      {/* Engine 30% / sentiment 20% / prompts 50% on the widest screens; below that prompts goes full width. */}
      <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_minmax(0,5fr)]">
        <EngineVisibilityCard trend={trend} />
        <SentimentCard sentiment={sentiment} />
        <div className="flex xl:col-span-2 2xl:col-span-1 [&>*]:flex-1">
          <PromptPerformanceCard prompts={prompts} engineOrder={trend.engines.map(e => e.engine)} />
        </div>
      </div>
      {/* Citation changes and domain analysis side by side on wide screens, stacked below. */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <CitationChangesCard changes={changes} />
        <DomainAnalysisCard view={domains} />
      </div>
      {/* Site errors last, full width, once the chart row no longer holds them. */}
      {errorsGoLast(data) && <ErrorsCard state={siteErrorsState} />}
    </>
  )
}

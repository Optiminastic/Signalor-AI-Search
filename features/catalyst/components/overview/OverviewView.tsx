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
import { PromptPerformanceCard } from '@/features/catalyst/components/overview/PromptPerformanceCard'
import { ReanalyzeButton } from '@/features/catalyst/components/overview/ReanalyzeButton'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { SentimentCard } from '@/features/catalyst/components/overview/SentimentCard'
import { DEFAULT_RANGE_DAYS, RANGE_OPTIONS } from '@/features/catalyst/overview-range'
import { useActiveProject } from '@/hooks/useActiveProject'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useOverviewData } from '@/hooks/useOverviewData'
import type { Kpi } from '@/hooks/useOverviewKpis'
import { useSiteErrors } from '@/hooks/useSiteErrors'
import { CalendarDays } from '@/lib/icons'

const DATE = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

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

/** The Overview: header and toolbar, the five numbers, and the competitor chart. */
export function OverviewView(): JSX.Element {
  const [range, setRange] = useState<number>(DEFAULT_RANGE_DAYS)
  const { activeOrg } = useActiveProject()
  const { kpis, trend, prompts, changes, sentiment, domains, lastAnalysed, isDemo } =
    useOverviewData(range)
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
      <div className="grid gap-4 xl:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
        <AnalyticsCard trend={trend} />
        <LeaderboardCard trend={trend} />
      </div>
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
      {/* Site errors last, full width: counts beside the worst findings. */}
      <ErrorsCard state={siteErrorsState} />
    </>
  )
}

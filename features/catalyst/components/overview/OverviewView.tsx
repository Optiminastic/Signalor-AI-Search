'use client'

import { useState } from 'react'

import { CitedSitesPopup } from '@/features/catalyst/components/cited-sites/CitedSitesPopup'
import { ExportButton } from '@/features/catalyst/components/overview/ExportButton'
import { OverviewCards } from '@/features/catalyst/components/overview/OverviewCards'
import { OverviewHeader } from '@/features/catalyst/components/overview/OverviewHeader'
import { ReanalyzeButton } from '@/features/catalyst/components/overview/ReanalyzeButton'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { overviewReady } from '@/features/catalyst/overview-loading'
import { DEFAULT_RANGE_DAYS, RANGE_OPTIONS } from '@/features/catalyst/overview-range'
import { useActiveProject } from '@/hooks/useActiveProject'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useHeld } from '@/hooks/useHeld'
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
        label="Time range for the key numbers"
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

/** The Overview: header and toolbar, then the key numbers and every card. */
export function OverviewView(): JSX.Element {
  const [range, setRange] = useState<number>(DEFAULT_RANGE_DAYS)
  const { activeOrg, slug, orgSlug = '' } = useActiveProject()
  const live = useOverviewData(range)
  // Sample data has no analysis of its own, so the pillars stay empty there.
  const latest = { data: live, errors: useSiteErrors(), slug: live.isDemo ? undefined : slug }
  const shown = useHeld(latest, { key: orgSlug, ready: overviewReady(latest) })
  const { kpis, trend, lastAnalysed, isDemo } = shown.data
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
      <OverviewCards {...shown} />
      <CitedSitesPopup slug={latest.slug} brandSlug={orgSlug} />
    </>
  )
}

'use client'

import { useMemo, useState } from 'react'

import {
  DEFAULT_FILTERS,
  filterCompetitors,
} from '@/features/catalyst/components/competitors/competitor-filters'
import { CompetitorsGrid } from '@/features/catalyst/components/competitors/CompetitorsGrid'
import { CompetitorsToolbar } from '@/features/catalyst/components/competitors/CompetitorsToolbar'
import { DataState } from '@/features/catalyst/components/DataState'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCompetitors, type MineBrand } from '@/hooks/useCompetitors'
import { useOverviewKpis } from '@/hooks/useOverviewKpis'

export function CompetitorsView(): JSX.Element {
  const { slug, activeOrg, isLoading: projectLoading } = useActiveProject()
  // Scores are AI visibility over the same answers as the Overview, so the brand and
  // its rivals are measured alike (the retired composite score always read 0).
  const { leaderboard, isLoading: kpisLoading } = useOverviewKpis()

  const mine = useMemo<MineBrand | undefined>(() => {
    if (!activeOrg) return undefined
    return { name: activeOrg.name, url: activeOrg.url }
  }, [activeOrg])

  const { data, isLoading, isError } = useCompetitors({ slug, mine, leaderboard })
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const shown = data && filterCompetitors(data, filters)

  return (
    <>
      {/* z-20 keeps the add-competitor form above the cards (cat-rise makes its own layer). */}
      <div className="cat-rise relative z-20 flex shrink-0 flex-wrap items-center gap-3 border-b border-[var(--cat-border)] pb-4">
        <div className="min-w-0">
          <h1 className="text-[19px] font-bold tracking-tight text-[var(--cat-ink)]">
            Competitors
          </h1>
          <p className="text-[13px] text-[var(--cat-ink-2)]">
            Benchmark rival brands across AI surfaces.
          </p>
        </div>
        <CompetitorsToolbar filters={filters} onChange={setFilters} />
      </div>
      <div className="-mx-3 mt-3 flex min-h-0 flex-1 flex-col overflow-y-auto px-3">
        <DataState
          isLoading={projectLoading || isLoading || kpisLoading}
          isError={isError}
          isEmpty={!slug || !data || data.length === 0}
          emptyTitle="No competitors yet"
          emptyHint="Run an analysis for this project to discover and benchmark rival brands."
        >
          {shown && <CompetitorsGrid competitors={shown} />}
        </DataState>
      </div>
    </>
  )
}

'use client'

import { basedOnLine } from '@/features/catalyst/competitor-analysis'
import { OwnBrandCard } from '@/features/catalyst/components/competitors/OwnBrandCard'
import { RivalCard } from '@/features/catalyst/components/competitors/RivalCard'
import { DataState } from '@/features/catalyst/components/DataState'
import { Draw } from '@/features/catalyst/components/Draw'
import { CompetitorsSkeleton } from '@/features/catalyst/components/skeletons/CompetitorsSkeleton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCompetitorSummary } from '@/hooks/useCompetitorAnalysis'
import { KPI_DAYS } from '@/hooks/useOverviewKpis'
import type { CompetitorSummary } from '@/lib/api/competitor-analysis'

function PageHead({ data }: { data: CompetitorSummary | undefined }): JSX.Element {
  return (
    <div className="cat-rise flex shrink-0 flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-[var(--cat-border)] pb-4">
      <div className="min-w-0">
        <h1 className="text-[19px] font-bold tracking-tight text-[var(--cat-ink)]">Competitors</h1>
        <p className="text-[13px] text-[var(--cat-ink-2)]">
          How often AI names you and your competitors, out of the same responses.
        </p>
      </div>
      {data && (
        <p className="text-[12.5px] text-[var(--cat-ink-3)] tabular-nums">
          {basedOnLine(data.based_on)}
        </p>
      )}
    </div>
  )
}

/** Your brand and every competitor you track, counted over the Overview's answers. */
export function CompetitorsView(): JSX.Element {
  const { slug, isLoading: projectLoading } = useActiveProject()
  const { data, isLoading, isError } = useCompetitorSummary(slug, KPI_DAYS)
  return (
    <>
      <PageHead data={data} />
      <div className="@container mt-3 flex flex-1 flex-col">
        <DataState
          isLoading={projectLoading || isLoading}
          skeleton={<CompetitorsSkeleton />}
          isError={isError}
          isEmpty={!slug || !data || data.competitors.length === 0}
          emptyTitle="No competitors yet"
          emptyHint="Add the brands you compete with to your brand profile in Settings. They are measured with your next analysis."
        >
          {data && (
            <Draw
              name="competitors"
              className="cat-stagger grid grid-cols-[minmax(0,1fr)] gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3"
            >
              <OwnBrandCard data={data} />
              {data.competitors.map(brand => (
                <RivalCard key={brand.id} brand={brand} data={data} />
              ))}
            </Draw>
          )}
        </DataState>
      </div>
    </>
  )
}

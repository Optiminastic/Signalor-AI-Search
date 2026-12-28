'use client'

import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import { CompareFilters } from '@/features/catalyst/components/competitors/detail/CompareFilters'
import { CompareTab } from '@/features/catalyst/components/competitors/detail/CompareTab'
import {
  isDetailTab,
  type DetailTab,
} from '@/features/catalyst/components/competitors/detail/detail-tabs'
import { DetailHeader } from '@/features/catalyst/components/competitors/detail/DetailHeader'
import { DetailTabs } from '@/features/catalyst/components/competitors/detail/DetailTabs'
import { SiteAuditTab } from '@/features/catalyst/components/competitors/detail/SiteAuditTab'
import { SourcesTab } from '@/features/catalyst/components/competitors/detail/SourcesTab'
import { DataState } from '@/features/catalyst/components/DataState'
import { CompetitorPageSkeleton } from '@/features/catalyst/components/skeletons/CompetitorPageSkeleton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCompetitorCompare } from '@/hooks/useCompetitorAnalysis'
import { KPI_DAYS } from '@/hooks/useOverviewKpis'
import { ApiError } from '@/lib/api/client'
import type { CompareFilter, CompetitorCompare } from '@/lib/api/competitor-analysis'

interface TabRoute {
  tab: DetailTab
  open: (tab: DetailTab) => void
  /** The same tab for another competitor. */
  pickRival: (id: number) => void
}

/** The open tab lives in the URL (`?tab=`), so Back and shared links land on it. */
function useTabRoute(): TabRoute {
  const router = useRouter()
  const pathname = usePathname()
  const raw = useSearchParams().get('tab')
  const brandPath = useBrandPath()
  const tab = isDetailTab(raw) ? raw : 'overview'
  return {
    tab,
    open: next => router.push(`${pathname}?tab=${next}`),
    pickRival: id => router.push(`${brandPath(`competitors/${id}`)}?tab=${tab}`),
  }
}

/** A new analysis lists its competitors afresh, so an old link can point at none. */
function NotFound(): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div className="flex min-h-[200px] flex-1 flex-col items-center justify-center gap-2 text-center">
      <p className="text-[13px] font-medium text-[var(--cat-ink)]">Competitor not found</p>
      <TransitionLink
        href={brandPath('competitors')}
        className="text-[12.5px] font-medium text-[#2f6bd8] hover:underline dark:text-[#8ab4ff]"
      >
        See all competitors
      </TransitionLink>
    </div>
  )
}

interface DetailBodyProps {
  slug: string
  data: CompetitorCompare
  filter: CompareFilter
  onFilter: (filter: CompareFilter) => void
}

/** The header, the tabs and the open one. */
function DetailBody({ slug, data, filter, onFilter }: DetailBodyProps): JSX.Element {
  const { tab, open, pickRival } = useTabRoute()
  const { rival } = data
  const comparing = tab !== 'sources' && tab !== 'audit'
  return (
    <div className="@container w-full">
      <DetailHeader data={data} onPickRival={pickRival}>
        {comparing && <CompareFilters based={data.based_on} filter={filter} onChange={onFilter} />}
      </DetailHeader>
      <DetailTabs active={tab} onChange={open} />
      <div className="mt-3 flex flex-col gap-3">
        {comparing && <CompareTab tab={tab} data={data} />}
        {tab === 'sources' && <SourcesTab key={rival.id} slug={slug} rival={rival} />}
        {tab === 'audit' && <SiteAuditTab key={rival.id} slug={slug} rival={rival} />}
      </div>
    </div>
  )
}

const isNotFound = (error: unknown): boolean => error instanceof ApiError && error.status === 404

/** You against one competitor, routed at /competitors/[competitorId]. */
export function CompetitorDetailView(): JSX.Element {
  const id = Number(useParams()?.competitorId)
  const { slug, isLoading: projectLoading } = useActiveProject()
  const [filter, setFilter] = useState<CompareFilter>({ days: KPI_DAYS, engine: '' })
  const { data, isLoading, error } = useCompetitorCompare(slug, id, filter)
  if (!Number.isFinite(id) || isNotFound(error)) return <NotFound />
  return (
    <DataState
      isLoading={projectLoading || isLoading}
      skeleton={<CompetitorPageSkeleton />}
      isError={Boolean(error)}
      isEmpty={!data}
    >
      {data && slug && <DetailBody slug={slug} data={data} filter={filter} onFilter={setFilter} />}
    </DataState>
  )
}

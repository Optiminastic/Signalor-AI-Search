'use client'

import { useCallback, useState } from 'react'

import type { BacklinkNav } from '@/features/catalyst/components/backlinks/explorer/useBacklinkNav'
import { DataState } from '@/features/catalyst/components/DataState'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { useMarketplace } from '@/hooks/useMarketplace'
import { PAGE_SIZES, type MarketplacePage } from '@/lib/api/marketplace'
import { SlidersHorizontal } from '@/lib/icons'

import { Pager } from '../Pager'

import { FilterPanel } from './FilterPanel'
import { activeCount, toQuery } from './market-query'
import { SORT_OPTIONS } from './marketplace-format'
import { MarketplaceTable } from './MarketplaceTable'
import { MarketSearch } from './MarketSearch'

const PAGE_SIZE_OPTIONS = PAGE_SIZES.map(n => ({ value: String(n), label: `${n} per page` }))
const LOADING = <SkeletonTable rows={12} columns={['w-20', 'w-20', 'w-14', 'w-14', 'w-16']} logo />

interface BrowseViewProps {
  slug: string | undefined
  nav: BacklinkNav
}

/** The site count, with sort and rows per page on the right. */
function ResultsBar({ nav, total }: { nav: BacklinkNav; total: number | undefined }): JSX.Element {
  const query = toQuery(nav.filters)
  return (
    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
      <p className="text-[13px] text-[var(--cat-ink-3)]" aria-live="polite">
        {total === undefined
          ? ' '
          : `${total.toLocaleString('en-US')} ${total === 1 ? 'site' : 'sites'}`}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <ToolbarSelect
          label="Sort"
          value={query.sort ?? 'authority'}
          options={SORT_OPTIONS}
          onChange={sort => nav.setFilters({ sort })}
        />
        <ToolbarSelect
          label="Rows per page"
          value={String(query.page_size)}
          options={PAGE_SIZE_OPTIONS}
          onChange={size => nav.setFilters({ size })}
        />
      </div>
    </div>
  )
}

function Results({ nav, data }: { nav: BacklinkNav; data: MarketplacePage }): JSX.Element {
  return (
    <>
      <MarketplaceTable
        rows={data.results}
        siteHref={site => nav.href({ filters: { ...nav.filters, site } })}
      />
      <Pager
        page={data.page}
        pageSize={data.page_size}
        total={data.total}
        onPage={page => nav.setFilters({ page: String(page) })}
      />
    </>
  )
}

/** Search and filters on the left (behind a button on narrow screens), the sites on the right. */
function Sidebar({ nav, data }: { nav: BacklinkNav; data?: MarketplacePage }): JSX.Element {
  const [open, setOpen] = useState(false)
  const count = activeCount(nav.filters)
  const { setFilters } = nav
  const search = useCallback((q: string): void => setFilters({ q: q || undefined }), [setFilters])
  return (
    <aside className="flex min-w-0 flex-col gap-3.5 @4xl:border-r @4xl:border-[var(--cat-border)] @4xl:pr-5">
      <MarketSearch value={nav.filters.q ?? ''} onChange={search} />
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        className="inline-flex h-[34px] items-center justify-center gap-2 rounded-lg border border-[var(--cat-card-border)] text-[13px] font-medium text-[var(--cat-ink)] @4xl:hidden"
      >
        <SlidersHorizontal size={15} aria-hidden />
        {count ? `Filters (${count})` : 'Filters'}
      </button>
      <div className={open ? '' : 'hidden @4xl:block'}>
        <FilterPanel filters={nav.filters} facets={data?.facets} onChange={setFilters} />
      </div>
    </aside>
  )
}

export function BrowseView({ slug, nav }: BrowseViewProps): JSX.Element {
  const { data, isLoading, isError } = useMarketplace(slug, toQuery(nav.filters))
  return (
    <div className="@container">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @4xl:grid-cols-[210px_minmax(0,1fr)] @4xl:gap-6">
        <Sidebar nav={nav} data={data} />
        <div className="min-w-0">
          <ResultsBar nav={nav} total={data?.total} />
          <DataState
            isLoading={isLoading || !slug}
            skeleton={LOADING}
            isError={isError}
            isEmpty={!data || data.results.length === 0}
            emptyTitle="No sites match"
            emptyHint="Try clearing a filter or searching for a different domain."
          >
            {data && <Results nav={nav} data={data} />}
          </DataState>
        </div>
      </div>
    </div>
  )
}

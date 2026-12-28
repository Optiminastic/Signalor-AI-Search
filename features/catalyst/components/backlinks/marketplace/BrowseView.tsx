'use client'

import { useDeferredValue, useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { useMarketplace } from '@/hooks/useMarketplace'
import {
  PAGE_SIZES,
  type Listing,
  type MarketplacePageSize,
  type MarketplaceQuery,
} from '@/lib/api/marketplace'

import { Pager } from '../Pager'

import { MarketplaceFilters } from './MarketplaceFilters'
import { MarketplaceTable } from './MarketplaceTable'

const PAGE_SIZE_OPTIONS = PAGE_SIZES.map(n => ({ value: String(n), label: `${n} per page` }))

interface BrowseViewProps {
  slug: string | undefined
  onOrder: (listing: Listing) => void
}

interface ResultsBarProps {
  total: number | undefined
  pageSize: MarketplacePageSize
  onPageSize: (size: MarketplacePageSize) => void
}

/** The site count, with the rows-per-page choice (25 or 50) on the right. */
function ResultsBar({ total, pageSize, onPageSize }: ResultsBarProps): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">
        {total === undefined ? ' ' : `${total.toLocaleString('en-US')} sites`}
      </p>
      <ToolbarSelect
        label="Rows per page"
        value={String(pageSize)}
        options={PAGE_SIZE_OPTIONS}
        onChange={v => onPageSize(Number(v) as MarketplacePageSize)}
      />
    </div>
  )
}

/** Search and filter the catalogue; every change goes back to page 1. */
const LOADING = <SkeletonTable rows={12} columns={['w-20', 'w-14', 'w-16', 'w-16', 'w-14']} logo />
const FIRST_PAGE: MarketplaceQuery = { sort: 'authority', page: 1, page_size: 25 }

export function BrowseView({ slug, onOrder }: BrowseViewProps): JSX.Element {
  const [query, setQuery] = useState(FIRST_PAGE)
  // Typing in the search box shouldn't fire a request per keystroke.
  const deferred = useDeferredValue(query)
  const { data, isLoading, isError } = useMarketplace(slug, deferred)

  return (
    <div className="flex flex-col gap-3">
      <MarketplaceFilters
        query={query}
        niches={data?.niches ?? []}
        onChange={patch => setQuery(q => ({ ...q, ...patch, page: 1 }))}
      />
      <ResultsBar
        total={data?.total}
        pageSize={query.page_size ?? 25}
        onPageSize={page_size => setQuery(q => ({ ...q, page_size, page: 1 }))}
      />
      <DataState
        isLoading={isLoading}
        skeleton={LOADING}
        isError={isError}
        isEmpty={!data || data.results.length === 0}
        emptyTitle="No sites match"
        emptyHint="Try clearing a filter or searching for a different domain."
      >
        {data && <MarketplaceTable rows={data.results} onOrder={onOrder} />}
        {data && (
          <Pager
            page={data.page}
            pageSize={data.page_size}
            total={data.total}
            onPage={page => setQuery(q => ({ ...q, page }))}
          />
        )}
      </DataState>
    </div>
  )
}

'use client'

import { useDeferredValue, useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { useMarketplace } from '@/hooks/useMarketplace'
import type { Listing, MarketplaceQuery } from '@/lib/api/marketplace'

import { Pager } from '../Pager'

import { MarketplaceFilters } from './MarketplaceFilters'
import { MarketplaceTable } from './MarketplaceTable'

interface BrowseViewProps {
  slug: string | undefined
  onOrder: (listing: Listing) => void
}

/** Search and filter the catalogue; every change goes back to page 1. */
export function BrowseView({ slug, onOrder }: BrowseViewProps): JSX.Element {
  const [query, setQuery] = useState<MarketplaceQuery>({ sort: 'authority', page: 1 })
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
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">
        {data ? `${data.total.toLocaleString('en-US')} sites` : ' '}
      </p>
      <DataState
        isLoading={isLoading}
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

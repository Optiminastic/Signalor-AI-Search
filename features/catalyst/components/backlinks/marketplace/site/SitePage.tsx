'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

import type { BacklinkNav } from '@/features/catalyst/components/backlinks/explorer/useBacklinkNav'
import { Card } from '@/features/catalyst/components/Card'
import { DataState } from '@/features/catalyst/components/DataState'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { useMarketplaceSite } from '@/hooks/useMarketplace'
import { ApiError } from '@/lib/api/client'
import type { MarketplaceSite } from '@/lib/api/marketplace'
import { ChevronRight } from '@/lib/icons'

import { useBrandSite, type BrandSite } from '../useBrandSite'

import { OrderPanel } from './OrderPanel'
import { SimilarSites } from './SimilarSites'
import { SiteEvidencePanel } from './SiteEvidencePanel'
import { SiteHeader } from './SiteHeader'
import { SiteTerms } from './SiteTerms'

const LOADING = <SkeletonTable rows={7} columns={['w-24', 'w-12']} />
/** Everything except the open site: the list the customer came from. */
const listFilters = ({ site: _site, ...rest }: Record<string, string>): Record<string, string> =>
  rest

function Breadcrumb({ nav, domain }: { nav: BacklinkNav; domain: string }): JSX.Element {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex min-w-0 items-center gap-1.5 text-[13px]">
      <Link
        href={nav.href({ filters: listFilters(nav.filters) })}
        className="shrink-0 text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)] hover:underline"
      >
        Marketplace
      </Link>
      <ChevronRight size={13} className="shrink-0 text-[var(--cat-ink-3)]" aria-hidden />
      <span className="min-w-0 font-semibold break-all text-[var(--cat-ink)]">{domain}</span>
    </nav>
  )
}

interface BodyProps {
  data: MarketplaceSite
  nav: BacklinkNav
  brand: BrandSite
}

function Body({ data, nav, brand }: BodyProps): JSX.Element {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_330px]">
      <Card className="gap-6 !p-5">
        <SiteHeader listing={data.site} />
        <SiteEvidencePanel evidence={data.evidence} />
        <SiteTerms listing={data.site} />
        <SimilarSites
          rows={data.similar}
          siteHref={site => nav.href({ filters: { ...nav.filters, site } })}
        />
      </Card>
      <OrderPanel
        {...brand}
        listing={data.site}
        balance={data.balance}
        onPlaced={() => nav.go({ filters: { view: 'orders' } })}
      />
    </div>
  )
}

/** One site: its numbers, why it matters for this brand, what is delivered, and the order form. */
export function SitePage({ nav }: { nav: BacklinkNav }): JSX.Element {
  const domain = nav.filters.site
  const brand = useBrandSite()
  const { data, isError, error } = useMarketplaceSite(brand.slug, domain)
  const top = useRef<HTMLDivElement>(null)
  const gone = error instanceof ApiError && error.status === 404

  // The list was scrolled down; the page about one site starts at its top.
  useEffect(() => {
    top.current?.scrollIntoView({ block: 'start' })
  }, [])

  return (
    <div ref={top} className="@container scroll-mt-32">
      <Breadcrumb nav={nav} domain={domain} />
      {data ? (
        <Body data={data} nav={nav} brand={brand} />
      ) : (
        <Card>
          <DataState
            isLoading={!isError}
            skeleton={LOADING}
            isError={isError && !gone}
            isEmpty={gone}
            emptyTitle="This site isn't for sale"
            emptyHint="It may have been removed. Go back to the Marketplace to see other sites."
          >
            {null}
          </DataState>
        </Card>
      )}
    </div>
  )
}

import type { Listing } from '@/lib/api/marketplace'

import { MarketplaceTable } from '../MarketplaceTable'

interface SimilarSitesProps {
  rows: Listing[]
  siteHref: (domain: string) => string
}

/** Up to three other sites in the same niche; nothing when there are none. */
export function SimilarSites({ rows, siteHref }: SimilarSitesProps): JSX.Element | null {
  if (rows.length === 0) return null
  return (
    <section>
      <h3 className="mb-1 text-[14.5px] font-semibold text-[var(--cat-ink)]">Similar sites</h3>
      <MarketplaceTable rows={rows} siteHref={siteHref} />
    </section>
  )
}

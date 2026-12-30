'use client'

import { useState } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import { OffpageSiteRow } from '@/features/catalyst/components/actions/OffpageSiteRow'
import { OrderSheet } from '@/features/catalyst/components/backlinks/marketplace/OrderSheet'
import { useBrandSite } from '@/features/catalyst/components/backlinks/marketplace/useBrandSite'
import { RequestNote } from '@/features/catalyst/components/backlinks/RequestNote'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Listing } from '@/lib/api/marketplace'
import type { CitationGap, CitationGaps } from '@/lib/api/prompts'

interface OffpageSitesProps {
  sites: CitationGap[]
  data: CitationGaps
}

function Head(): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[var(--cat-border-soft)] px-4 py-2.5">
      <h3 className="flex-1 text-[13px] font-semibold text-[var(--cat-ink)]">
        Top AI-cited third-party domains
      </h3>
      <TransitionLink
        href={`${brandPath('backlinks')}?tab=gaps`}
        className="text-[12px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
      >
        Open in Citation Gaps
      </TransitionLink>
    </div>
  )
}

/** The third-party sites AI cited, inside the Actions page's Off-page section. */
export function OffpageSites({ sites, data }: OffpageSitesProps): JSX.Element {
  const { slug, brandUrl, brandHost } = useBrandSite()
  const [ordering, setOrdering] = useState<Listing | null>(null)
  return (
    <div>
      <Head />
      <ul className="divide-y divide-[var(--cat-border-soft)]">
        {sites.map(gap => (
          <OffpageSiteRow
            key={gap.domain}
            gap={gap}
            slug={slug}
            allowance={data.requests}
            onOrder={setOrdering}
          />
        ))}
      </ul>
      <div className="border-t border-[var(--cat-border-soft)] px-4 py-2.5">
        <RequestNote allowance={data.requests} />
      </div>
      {ordering && (
        <OrderSheet
          listing={ordering}
          slug={slug}
          brandUrl={brandUrl}
          brandHost={brandHost}
          balance={data.balance ?? 0}
          onClose={() => setOrdering(null)}
          onPlaced={() => setOrdering(null)}
        />
      )}
    </div>
  )
}

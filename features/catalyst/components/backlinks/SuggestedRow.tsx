import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { Listing } from '@/lib/api/marketplace'

import { GetPlacedLink } from './GetPlacedLink'
import { formatCredits, formatTraffic } from './marketplace/marketplace-format'

interface SuggestedRowProps {
  listing: Listing
  basis: 'niche' | 'popular'
}

/**
 * A marketplace site listed with the gaps. Tagged "Suggested" because, unlike
 * the gap rows, AI has not cited it for these prompts yet.
 */
export function SuggestedRow({ listing, basis }: SuggestedRowProps): JSX.Element {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--cat-border)] py-3 last:border-0">
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2">
          <SiteFavicon domain={listing.domain} size={18} />
          <span className="truncate text-[13.5px] font-semibold text-[var(--cat-ink)]">
            {listing.domain}
          </span>
          <span className="shrink-0 rounded-md bg-[var(--cat-hover)] px-1.5 py-px text-[11px] font-medium text-[var(--cat-ink-2)]">
            Suggested
          </span>
        </span>
        <span className="mt-0.5 block text-[11.5px] text-[var(--cat-ink-3)]">
          {basis === 'niche' ? 'In your market' : 'High authority'} · authority{' '}
          {listing.authority ?? '—'} · {formatTraffic(listing.traffic)} monthly visits ·{' '}
          {formatCredits(listing.credits)} · not yet cited in your answers
        </span>
      </span>
      <GetPlacedLink listing={listing} />
    </li>
  )
}

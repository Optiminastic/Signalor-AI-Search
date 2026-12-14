import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { GREEN } from '@/features/catalyst/constants'
import type { Listing } from '@/lib/api/marketplace'

interface ListingSiteProps {
  listing: Listing
}

/** Logo, domain, and what kind of placement it is. Never names the vendor. */
export function ListingSite({ listing }: ListingSiteProps): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <SiteFavicon domain={listing.domain} size={18} />
      <span className="min-w-0">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[13px] font-medium text-[var(--cat-ink)]">
            {listing.domain}
          </span>
          {listing.ai_cited && (
            <span
              className="shrink-0 rounded-sm px-1.5 py-px text-[10.5px] font-semibold"
              style={{
                color: GREEN,
                background: 'color-mix(in srgb, currentColor 12%, transparent)',
              }}
            >
              AI cites this site
            </span>
          )}
        </span>
        <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">
          {listing.link_type_label}
          {listing.dofollow ? ' · dofollow' : ' · nofollow'}
          {listing.niches.length > 0 ? ` · ${listing.niches.slice(0, 2).join(', ')}` : ''}
        </span>
      </span>
    </span>
  )
}

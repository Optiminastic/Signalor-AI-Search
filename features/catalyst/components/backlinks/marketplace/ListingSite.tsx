import Link from 'next/link'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { Listing } from '@/lib/api/marketplace'

import { CitedBadge } from './CitedBadge'
import { nicheName } from './market-query'
import { formatTraffic } from './marketplace-format'

interface ListingSiteProps {
  listing: Listing
  href: string
}

/** What the hidden columns say, for narrow screens. */
function narrowSummary(listing: Listing): string {
  const spam = listing.spam_score === null ? '' : `Spam ${listing.spam_score}%`
  const authority = listing.authority === null ? '' : `DA ${listing.authority}`
  return [authority, spam, `${formatTraffic(listing.traffic)} visits`].filter(Boolean).join(' · ')
}

/** Logo, domain and niches; the domain opens the site's page. Never names the vendor. */
export function ListingSite({ listing, href }: ListingSiteProps): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <SiteFavicon domain={listing.domain} size={22} />
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <Link
            href={href}
            className="text-[13px] font-semibold break-all text-[var(--cat-ink)] hover:underline"
          >
            {listing.domain}
          </Link>
          {listing.ai_cited && <CitedBadge />}
        </span>
        <span className="block text-[12px] text-[var(--cat-ink-3)]">
          {listing.niches.slice(0, 2).map(nicheName).join(', ')}
        </span>
        <span className="block text-[12px] text-[var(--cat-ink-2)] @2xl/list:hidden">
          {narrowSummary(listing)}
        </span>
      </span>
    </span>
  )
}

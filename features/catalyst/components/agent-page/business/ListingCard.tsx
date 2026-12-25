import { MessageSquare, Star } from 'lucide-react'

import { SECONDARY_BUTTON } from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { listingChecklist } from '@/features/catalyst/components/agent-page/business/business-model'
import { ListingCompleteness } from '@/features/catalyst/components/agent-page/business/ListingCompleteness'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import { BLUE, YELLOW } from '@/features/catalyst/constants'
import type { BusinessListing } from '@/lib/api/agent-mode-business-profile'

interface ListingCardProps {
  listing: BusinessListing
  checking: boolean
  onCheckNow: () => void
}

const NOTE = 'text-[12.5px] text-[var(--cat-ink-2)]'

/** The listing's star rating and how many reviews it rests on. */
function Reviews({ listing }: { listing: BusinessListing }): JSX.Element {
  const reviews = listing.reviews ?? 0
  return (
    <div className="grid grid-cols-2 gap-2">
      <StatTile
        {...{ label: 'Rating', icon: Star, color: YELLOW }}
        value={listing.rating === null ? '-' : listing.rating.toFixed(1)}
        note={listing.rating === null ? 'No reviews yet' : 'out of 5 stars'}
      />
      <StatTile
        {...{ label: 'Reviews', value: String(reviews), icon: MessageSquare, color: BLUE }}
        note={reviews === 1 ? 'review on Google' : 'reviews on Google'}
      />
    </div>
  )
}

function Details({ listing, checking, onCheckNow }: ListingCardProps): JSX.Element {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-[var(--cat-ink)]">{listing.name}</p>
          {listing.category && <p className={NOTE}>{listing.category}</p>}
        </div>
        <button type="button" disabled={checking} onClick={onCheckNow} className={SECONDARY_BUTTON}>
          {checking ? 'Checking…' : 'Check again'}
        </button>
      </div>
      {listing.address && <p className={NOTE}>{listing.address}</p>}
      {listing.link && (
        <a
          href={listing.link}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start text-[12.5px] font-medium text-[#e04a3d] hover:underline"
        >
          Open on Google Maps
        </a>
      )}
    </div>
  )
}

/** The brand's Google Business Profile, as Google shows it, and how complete it is. */
export function ListingCard(props: ListingCardProps): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <Details {...props} />
      <Reviews listing={props.listing} />
      <ListingCompleteness
        title="What your listing shows"
        note="Details the last check read from Google"
        items={listingChecklist(props.listing)}
        missingWord="not found"
      />
    </div>
  )
}

import { PLAN_TD } from '@/features/catalyst/components/plan/plan-styles'
import {
  cheapestLabel,
  listingLabel,
  type CheapestTone,
} from '@/features/catalyst/signals/google-shopping-view-model'
import type { ShoppingListing } from '@/lib/api/google-shopping'

const TONE: Record<CheapestTone, string> = {
  good: 'text-[#15803d] dark:text-[#4ade80]',
  bad: 'text-[#b91c1c] dark:text-[#f87171]',
  none: 'text-[var(--cat-ink-2)]',
}

/** The two Google Shopping columns of a product row. */
export function GoogleCells({ listing }: { listing: ShoppingListing | undefined }): JSX.Element {
  const cheapest = cheapestLabel(listing)
  const notFound = listing?.found === false && listing.state === 'done'
  return (
    <>
      <td
        className={`${PLAN_TD} tabular-nums ${notFound ? 'text-[#b45309] dark:text-[#fbbf24]' : ''}`}
      >
        {listingLabel(listing)}
        {listing?.price_mismatch ? (
          <span className="block text-[11.5px] text-[#b91c1c] dark:text-[#f87171]">
            Price differs from page
          </span>
        ) : null}
      </td>
      <td className={`${PLAN_TD} max-w-0 truncate tabular-nums ${TONE[cheapest.tone]}`}>
        {cheapest.text}
      </td>
    </>
  )
}

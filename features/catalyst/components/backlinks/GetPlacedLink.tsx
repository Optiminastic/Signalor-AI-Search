import { TransitionLink } from '@/components/TransitionLink'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Listing } from '@/lib/api/marketplace'
import { ArrowRight } from '@/lib/icons'

import { formatCredits } from './marketplace/marketplace-format'

/** A quiet red text action with an arrow, for the end of a row. */
export const ROW_ACTION =
  'text-primary-ink inline-flex h-[34px] shrink-0 items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap underline-offset-[3px] hover:underline'

/** Opens a marketplace site's own page, where it is ordered. */
export function GetPlacedLink({ listing }: { listing: Listing }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <TransitionLink
      href={`${brandPath('backlinks')}?tab=marketplace&site=${encodeURIComponent(listing.domain)}`}
      aria-label={`Get placed on ${listing.domain} for ${formatCredits(listing.credits)}`}
      className={ROW_ACTION}
    >
      Get placed
      <ArrowRight size={15} aria-hidden />
    </TransitionLink>
  )
}

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { NEG } from '@/features/catalyst/constants'
import type { Listing } from '@/lib/api/marketplace'
import type { CitationGap } from '@/lib/api/prompts'
import { ShoppingBag } from '@/lib/icons'

import { formatCredits } from './marketplace/marketplace-format'

interface GapOfferProps {
  gap: CitationGap
  onOrder: (listing: Listing) => void
}

/** The right-hand action: a placement we sell on this exact site, or a quiet "not available". */
export function GapOffer({ gap, onOrder }: GapOfferProps): JSX.Element {
  const offer = gap.offer
  if (!offer)
    return <span className="shrink-0 text-[11.5px] text-[var(--cat-ink-3)]">Outreach only</span>
  return (
    <PrimaryButton icon={ShoppingBag} onClick={() => onOrder(offer)}>
      Get placed · {formatCredits(offer.credits)}
    </PrimaryButton>
  )
}

/** Chips for each competitor AI recommended in the answers that cited this site. */
export function GapEvidence({ gap }: { gap: CitationGap }): JSX.Element | null {
  if (gap.competitors_named.length === 0) return null
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
      <span className="text-[11.5px] font-medium" style={{ color: NEG }}>
        AI recommended instead of you:
      </span>
      {gap.competitors_named.map(name => (
        <span
          key={name}
          className="rounded-md border border-[var(--cat-card-border)] bg-[var(--cat-content)] px-1.5 py-px text-[11.5px] font-medium text-[var(--cat-ink)]"
        >
          {name}
        </span>
      ))}
    </span>
  )
}

/** Logo and domain for a gap row. */
export function GapSite({ gap }: { gap: CitationGap }): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <SiteFavicon domain={gap.domain} size={18} />
      <span className="truncate text-[13.5px] font-semibold text-[var(--cat-ink)]">
        {gap.domain}
      </span>
    </span>
  )
}

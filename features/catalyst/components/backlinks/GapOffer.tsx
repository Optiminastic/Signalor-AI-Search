import type { Listing } from '@/lib/api/marketplace'
import type { CitationGap } from '@/lib/api/prompts'

import { formatCredits } from './marketplace/marketplace-format'

interface GapOfferProps {
  gap: CitationGap
  onOrder: (listing: Listing) => void
}

/** "Available · 10,000 credits · Order placement" when we sell this exact site. */
export function GapOffer({ gap, onOrder }: GapOfferProps): JSX.Element | null {
  const offer = gap.offer
  if (!offer) return null
  return (
    <button
      type="button"
      onClick={() => onOrder(offer)}
      className="inline-flex h-[28px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--cat-card-border)] px-2.5 text-[12px] font-semibold text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]"
    >
      Order placement
      <span className="font-normal text-[var(--cat-ink-3)] tabular-nums">
        {formatCredits(offer.credits)}
      </span>
    </button>
  )
}

/** "AI named Motorbae and Wayward here, not you." */
export function GapEvidence({ gap }: { gap: CitationGap }): JSX.Element | null {
  const names = gap.competitors_named
  if (names.length === 0) return null
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
  return (
    <span className="block text-[11.5px] text-[var(--cat-ink-2)]">
      AI recommended <span className="font-semibold text-[var(--cat-ink)]">{list}</span> in these
      answers, not you
    </span>
  )
}

import type { Listing } from '@/lib/api/marketplace'

import { ListingSite } from './marketplace/ListingSite'
import { formatCredits } from './marketplace/marketplace-format'

interface SimilarOffersProps {
  offers: Listing[]
  basis: 'niche' | 'popular'
  onOrder: (listing: Listing) => void
}

/**
 * Marketplace sites for the gaps we can't sell directly. Labelled as similar
 * (or popular), never as sites AI cites: we only know that for the gap list.
 */
export function SimilarOffers({ offers, basis, onOrder }: SimilarOffersProps): JSX.Element | null {
  if (offers.length === 0) return null
  return (
    <section className="mt-5 border-t border-[var(--cat-border)] pt-4">
      <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">
        {basis === 'niche'
          ? 'Similar sites we can place you on'
          : 'Popular sites we can place you on'}
      </h3>
      <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)]">
        {basis === 'niche'
          ? 'In the same market as your competitors. Not yet seen in your AI answers.'
          : 'High-authority sites from our marketplace. Not yet seen in your AI answers.'}
      </p>
      <ul className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
        {offers.map(o => (
          <li
            key={o.id}
            className="flex items-center gap-3 rounded-xl border border-[var(--cat-card-border)] px-3 py-2"
          >
            <span className="min-w-0 flex-1">
              <ListingSite listing={o} />
            </span>
            <button
              type="button"
              onClick={() => onOrder(o)}
              className="h-[28px] shrink-0 rounded-lg border border-[var(--cat-card-border)] px-2.5 text-[12px] font-semibold text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]"
            >
              Get placed · {formatCredits(o.credits)}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

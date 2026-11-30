import {
  isWaiting,
  listingLabel,
  money,
} from '@/features/catalyst/signals/google-shopping-view-model'
import type { ShoppingListing } from '@/lib/api/google-shopping'
import { ArrowUpRight } from '@/lib/icons'

const SECTION = 'text-[11px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase'
const BOX =
  'flex flex-col divide-y divide-[var(--cat-card-border)] rounded-xl border border-[var(--cat-card-border)]'

interface Row {
  key: string
  name: string
  detail: string
  price: string
}

function Rows({ rows, empty }: { rows: Row[]; empty: string }): JSX.Element {
  if (rows.length === 0) return <p className="text-[12.5px] text-[var(--cat-ink-3)]">{empty}</p>
  return (
    <ul className={BOX}>
      {rows.map(r => (
        <li key={r.key} className="flex items-center justify-between gap-3 px-3 py-2">
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium text-[var(--cat-ink)]">
              {r.name}
            </span>
            <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">{r.detail}</span>
          </span>
          <span className="shrink-0 text-[13px] text-[var(--cat-ink)] tabular-nums">{r.price}</span>
        </li>
      ))}
    </ul>
  )
}

function Summary({ listing }: { listing: ShoppingListing }): JSX.Element {
  const rating = listing.rating
    ? ` · ${listing.rating}★ (${listing.reviews_count ?? 0} reviews)`
    : ''
  return (
    <div className="flex flex-col gap-1 text-[13px] text-[var(--cat-ink-2)]">
      <p>
        <strong className="text-[var(--cat-ink)]">
          {listing.found ? `Listed ${listingLabel(listing)}` : listingLabel(listing)}
        </strong>
        {listing.found ? rating : null}
      </p>
      {listing.price_mismatch ? (
        <p className="text-[#b91c1c] dark:text-[#f87171]">
          Google shows a different price from your page. Merchant Center can reject products for
          this: update your feed.
        </p>
      ) : null}
      {listing.error ? (
        <p className="text-[12px] text-[var(--cat-ink-3)]">{listing.error}</p>
      ) : null}
      {listing.shopping_url ? (
        <a
          href={listing.shopping_url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-[12.5px] hover:underline"
        >
          View in Google Shopping <ArrowUpRight size={12} aria-hidden />
        </a>
      ) : null}
    </div>
  )
}

function sellerRows(listing: ShoppingListing): Row[] {
  return listing.sellers.map(s => ({
    key: `${s.domain}-${s.name}`,
    name: s.name || s.domain,
    detail: [
      s.domain,
      s.availability,
      s.shipping && s.shipping !== '0' ? `+${money(s.shipping, s.currency)} shipping` : '',
    ]
      .filter(Boolean)
      .join(' · '),
    price: money(s.total_price, s.currency),
  }))
}

function competitorRows(listing: ShoppingListing): Row[] {
  return listing.competitors.map((c, i) => ({
    key: `${i}-${c.domain}`,
    name: c.title,
    detail: c.seller || c.domain,
    price: money(c.price, c.currency),
  }))
}

/** Google Shopping in the product drawer: your listing, other sellers, or who shows up instead. */
export function GoogleShoppingSection({ listing }: { listing: ShoppingListing }): JSX.Element {
  if (isWaiting(listing)) {
    return (
      <section className="flex flex-col gap-2">
        <h4 className={SECTION}>Google Shopping</h4>
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">
          Checking Google Shopping… results usually arrive within a few minutes.
        </p>
      </section>
    )
  }
  const others = listing.found ? sellerRows(listing) : competitorRows(listing)
  return (
    <section className="flex flex-col gap-3">
      <h4 className={SECTION}>Google Shopping</h4>
      <Summary listing={listing} />
      <h4 className={SECTION}>
        {listing.found ? 'Other sellers of this product' : 'Showing up instead'}
      </h4>
      <Rows
        rows={others}
        empty={listing.found ? 'No other sellers found.' : 'No listings found for this search.'}
      />
    </section>
  )
}

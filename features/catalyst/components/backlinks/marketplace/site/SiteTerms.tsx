import type { Listing } from '@/lib/api/marketplace'

import { countryName } from '../market-query'

/** What the customer gets for the price. */
export function SiteTerms({ listing }: { listing: Listing }): JSX.Element {
  const terms = [
    ['Placement', listing.link_type_label],
    ['Link', listing.link_rel_label],
    ['Country', countryName(listing.country)],
    ['Delivery', `About ${listing.turnaround_days} days`],
  ]
  return (
    <section>
      <h3 className="mb-2 text-[14.5px] font-semibold text-[var(--cat-ink)]">What you get</h3>
      <dl className="grid grid-cols-1 gap-x-9 @2xl:grid-cols-2">
        {terms.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-4 border-t border-[var(--cat-border)] py-2.5 text-[13px]"
          >
            <dt className="text-[var(--cat-ink-2)]">{label}</dt>
            <dd className="text-right font-semibold text-[var(--cat-ink)]">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

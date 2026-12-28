import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Draw } from '@/features/catalyst/components/Draw'
import type { Listing } from '@/lib/api/marketplace'

import { ListingSite } from './ListingSite'
import { formatCredits, formatTraffic } from './marketplace-format'

const HEAD =
  'py-2 text-left text-[11px] font-semibold tracking-[0.06em] text-[var(--cat-ink-3)] uppercase'

interface MarketplaceTableProps {
  rows: Listing[]
  onOrder: (listing: Listing) => void
}

function Row({
  listing,
  onOrder,
}: {
  listing: Listing
  onOrder: (l: Listing) => void
}): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-border)]">
      <td className="max-w-[320px] py-2.5 pr-4">
        <ListingSite listing={listing} />
      </td>
      <td className="py-2.5 pr-4">
        {listing.authority === null ? (
          <span className="text-[13px] text-[var(--cat-ink-3)]">—</span>
        ) : (
          <TickBar value={listing.authority} ticks={10} />
        )}
      </td>
      <td className="py-2.5 pr-4 text-[13px] text-[var(--cat-ink)] tabular-nums">
        {formatTraffic(listing.traffic)}
      </td>
      <td className="py-2.5 pr-4 text-[13px] text-[var(--cat-ink-2)] tabular-nums">
        {listing.turnaround_days} days
      </td>
      <td className="py-2.5 pr-4 text-right text-[13px] font-semibold text-[var(--cat-ink)] tabular-nums">
        {formatCredits(listing.credits)}
      </td>
      <td className="py-2.5 text-right">
        <button
          type="button"
          onClick={() => onOrder(listing)}
          className="h-[30px] cursor-pointer rounded-lg border border-[var(--cat-card-border)] px-3 text-[12.5px] font-semibold whitespace-nowrap text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]"
        >
          Buy now
        </button>
      </td>
    </tr>
  )
}

/** The catalogue: one row per site, price in credits, a Buy now button. */
export function MarketplaceTable({ rows, onOrder }: MarketplaceTableProps): JSX.Element {
  return (
    <Draw name="listings" className="relative overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr>
            <th className={HEAD}>Site</th>
            <th className={HEAD}>Authority</th>
            <th className={HEAD}>Traffic</th>
            <th className={HEAD}>Turnaround</th>
            <th className={`${HEAD} text-right`}>Price</th>
            <th className={HEAD}>
              <span className="sr-only">Buy</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(l => (
            <Row key={l.id} listing={l} onOrder={onOrder} />
          ))}
        </tbody>
      </table>
    </Draw>
  )
}

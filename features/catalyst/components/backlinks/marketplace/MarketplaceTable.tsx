import Link from 'next/link'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Draw } from '@/features/catalyst/components/Draw'
import type { Listing } from '@/lib/api/marketplace'

import { ListingSite } from './ListingSite'
import { countryName } from './market-query'
import { formatTraffic } from './marketplace-format'
import { SpamScore } from './SpamScore'

const HEAD = 'py-2 pr-4 text-left text-[12px] font-medium whitespace-nowrap text-[var(--cat-ink-3)]'
const CELL = 'py-2.5 pr-4 text-[13px] text-[var(--cat-ink)] whitespace-nowrap'
// Columns drop out as the list narrows; the site cell then carries their facts.
const WIDE = 'hidden @2xl/list:table-cell'
const WIDER = 'hidden @3xl/list:table-cell'
const VIEW =
  'inline-flex h-[30px] items-center rounded-lg border border-[var(--cat-card-border)] px-3 text-[12.5px] font-semibold text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]'

interface MarketplaceTableProps {
  rows: Listing[]
  /** Address of a site's page. */
  siteHref: (domain: string) => string
}

/** "78" with a small bar once there is room for it. */
function Score({ value }: { value: number | null }): JSX.Element {
  if (value === null) return <span className="text-[var(--cat-ink-3)]">—</span>
  return (
    <span className="flex items-center gap-2">
      <span className="w-6 font-semibold tabular-nums">{value}</span>
      <span className="hidden @4xl/list:block" aria-hidden>
        <TickBar value={value} ticks={10} showValue={false} />
      </span>
    </span>
  )
}

function Row({ listing, href }: { listing: Listing; href: string }): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-border)]">
      <td className="py-2.5 pr-4">
        <ListingSite listing={listing} href={href} />
      </td>
      <td className={`${CELL} ${WIDE}`}>
        <Score value={listing.authority} />
      </td>
      <td className={`${CELL} ${WIDE}`}>
        <Score value={listing.domain_rating} />
      </td>
      <td className={`${CELL} ${WIDE} text-right tabular-nums`}>
        {formatTraffic(listing.traffic)}
      </td>
      <td className={`${CELL} ${WIDE}`}>
        <SpamScore score={listing.spam_score} />
      </td>
      <td className={`${CELL} ${WIDER}`}>{countryName(listing.country)}</td>
      <td className={`${CELL} text-right`}>
        <span className="font-semibold tabular-nums">
          {listing.credits.toLocaleString('en-US')}
        </span>{' '}
        <span className="block text-[12px] text-[var(--cat-ink-3)] @lg/list:inline">credits</span>
      </td>
      <td className="py-2.5 text-right">
        <Link href={href} className={VIEW} aria-label={`View ${listing.domain}`}>
          View
        </Link>
      </td>
    </tr>
  )
}

/** The catalogue: one row per site, each opening that site's page. */
export function MarketplaceTable({ rows, siteHref }: MarketplaceTableProps): JSX.Element {
  return (
    <Draw name="listings" className="@container/list">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={HEAD}>Site</th>
            <th className={`${HEAD} ${WIDE}`}>DA</th>
            <th className={`${HEAD} ${WIDE}`}>DR</th>
            <th className={`${HEAD} ${WIDE} text-right`}>Traffic a month</th>
            <th className={`${HEAD} ${WIDE}`}>Spam score</th>
            <th className={`${HEAD} ${WIDER}`}>Country</th>
            <th className={`${HEAD} text-right`}>Price</th>
            <th className={HEAD}>
              <span className="sr-only">View</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(l => (
            <Row key={l.id} listing={l} href={siteHref(l.domain)} />
          ))}
        </tbody>
      </table>
    </Draw>
  )
}

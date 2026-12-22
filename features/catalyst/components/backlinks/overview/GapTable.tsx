'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { CompareRow, GapRow } from '@/lib/api/backlinkExplorer'
import type { Listing } from '@/lib/api/marketplace'
import { ShoppingBag } from '@/lib/icons'

import { NavLink, OpenLink } from '../explorer/NavLink'
import type { BacklinkNav } from '../explorer/useBacklinkNav'
import { formatCredits } from '../marketplace/marketplace-format'
import { formatCount } from '../profile/profile-format'

import { DomainHead } from './DomainHead'

interface GapTableProps {
  gap: GapRow[]
  targets: string[]
  /** The compared domains, for each column's colour. */
  rows: CompareRow[]
  nav: BacklinkNav
  onOrder: (listing: Listing) => void
  /** The lookup failed, as opposed to finding no gaps. */
  unavailable?: boolean
}

function SiteCell({ domain }: { domain: string }): JSX.Element {
  return (
    <td className="px-4 py-2.5">
      <span className="flex min-w-[160px] items-center gap-1.5">
        <SiteFavicon domain={domain} size={16} />
        <span
          className="max-w-[220px] truncate font-medium whitespace-nowrap text-[var(--cat-ink)]"
          title={domain}
        >
          {domain}
        </span>
        <OpenLink url={`https://${domain}`} label={domain} />
      </span>
    </td>
  )
}

function GapLine({
  row,
  targets,
  nav,
  onOrder,
}: Omit<GapTableProps, 'gap' | 'rows'> & { row: GapRow }): JSX.Element {
  return (
    <tr className="border-b border-[var(--cat-border)] last:border-0">
      <SiteCell domain={row.domain} />
      <td className="px-4 py-2.5 text-right whitespace-nowrap tabular-nums">{row.authority}</td>
      {targets.map((t, i) => (
        <td key={t} className="px-3 py-2.5 text-right tabular-nums">
          {row.backlinks[i] ? (
            <NavLink
              href={nav.href({ tab: 'backlinks', domain: t, filters: { from: row.domain } })}
            >
              {formatCount(row.backlinks[i])}
            </NavLink>
          ) : (
            <span className="text-[var(--cat-ink-3)]">0</span>
          )}
        </td>
      ))}
      <td className="px-4 py-2.5 text-right">
        {row.offer && (
          <PrimaryButton
            icon={ShoppingBag}
            title={`Get placed on ${row.domain} for ${formatCredits(row.offer.credits)}`}
            onClick={() => onOrder(row.offer as Listing)}
          >
            Get placed
          </PrimaryButton>
        )}
      </td>
    </tr>
  )
}

/** Sites linking to your competitors but not to you, with an order button when we sell them. */
export function GapTable({
  gap,
  targets,
  rows,
  nav,
  onOrder,
  unavailable = false,
}: GapTableProps): JSX.Element {
  if (gap.length === 0)
    return (
      <p className="px-4 py-6 text-[13px] text-[var(--cat-ink-3)]">
        {unavailable ? "Couldn't load link opportunities right now." : 'No link gaps found yet.'}
      </p>
    )
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-[var(--cat-border)] text-[12px] text-[var(--cat-ink-3)]">
            <th scope="col" className="px-4 py-2.5 text-left font-medium whitespace-nowrap">
              Referring domain
            </th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">
              Authority
            </th>
            {targets.map(t => (
              <DomainHead key={t} domain={t} rows={rows} />
            ))}
            <th scope="col" className="px-4 py-2.5" />
          </tr>
        </thead>
        <tbody>
          {gap.map(row => (
            <GapLine key={row.domain} row={row} targets={targets} nav={nav} onOrder={onOrder} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

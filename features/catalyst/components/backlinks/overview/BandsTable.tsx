'use client'

import type { CompareRow } from '@/lib/api/backlinkExplorer'

import { NavLink } from '../explorer/NavLink'
import type { BacklinkNav } from '../explorer/useBacklinkNav'
import { formatCount } from '../profile/profile-format'

import { DomainHead } from './DomainHead'

const BANDS = ['81-100', '61-80', '41-60', '21-40', '0-20']

/** Referring domains by authority range; each count opens that range's domains. */
export function BandsTable({ rows, nav }: { rows: CompareRow[]; nav: BacklinkNav }): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-[var(--cat-border)] text-[12px] text-[var(--cat-ink-3)]">
            <th scope="col" className="px-4 py-2.5 text-left font-medium">
              Authority range
            </th>
            {rows.map(r => (
              <DomainHead key={r.domain} domain={r.domain} rows={rows} />
            ))}
          </tr>
        </thead>
        <tbody>
          {BANDS.map(band => (
            <tr key={band} className="border-b border-[var(--cat-border)] last:border-0">
              <td className="px-4 py-2.5">{band.replace('-', '–')}</td>
              {rows.map(r => (
                <td
                  key={r.domain}
                  className={`px-3 py-2.5 text-right tabular-nums ${r.is_brand ? 'bg-[var(--cat-hover)]' : ''}`}
                >
                  <BandCount row={r} band={band} nav={nav} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface BandCountProps {
  row: CompareRow
  band: string
  nav: BacklinkNav
}

/** One count, linking to that range's domains; a dash when the counts couldn't load. */
function BandCount({ row, band, nav }: BandCountProps): JSX.Element {
  if (!row.bands) {
    return (
      <span className="text-[var(--cat-ink-3)]" title="Couldn't load these counts">
        –
      </span>
    )
  }
  return (
    <NavLink href={nav.href({ tab: 'domains', domain: row.domain, filters: { band } })}>
      {formatCount(row.bands[band] ?? 0)}
    </NavLink>
  )
}

'use client'

import type { CompareRow } from '@/lib/api/backlinkExplorer'

import { NavLink } from '../explorer/NavLink'
import type { BacklinkNav } from '../explorer/useBacklinkNav'
import { formatCount } from '../profile/profile-format'

import { seriesColor } from './compare-format'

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
            {rows.map((r, i) => (
              <th key={r.domain} scope="col" className="px-4 py-2.5 text-right font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: seriesColor(i) }} />
                  {r.domain}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BANDS.map(band => (
            <tr key={band} className="border-b border-[var(--cat-border)] last:border-0">
              <td className="px-4 py-2.5">{band.replace('-', ' – ')}</td>
              {rows.map(r => (
                <td
                  key={r.domain}
                  className={`px-4 py-2.5 text-right tabular-nums ${r.is_brand ? 'bg-[var(--cat-hover)]' : ''}`}
                >
                  <NavLink href={nav.href({ tab: 'domains', domain: r.domain, filters: { band } })}>
                    {formatCount(r.bands[band] ?? 0)}
                  </NavLink>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

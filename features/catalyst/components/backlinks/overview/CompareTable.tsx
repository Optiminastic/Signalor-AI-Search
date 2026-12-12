'use client'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { CompareRow } from '@/lib/api/backlinkExplorer'

import { Tag } from '../explorer/ExplorerBits'
import { NavLink } from '../explorer/NavLink'
import type { BacklinkNav } from '../explorer/useBacklinkNav'
import { formatCount } from '../profile/profile-format'

import { followSplit, seriesColor } from './compare-format'

export function DomainLabel({ row, index }: { row: CompareRow; index: number }): JSX.Element {
  return (
    <span className="flex items-center gap-2">
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ background: seriesColor(index) }}
      />
      <SiteFavicon domain={row.domain} size={16} />
      <span className="truncate font-medium text-[var(--cat-ink)]">{row.domain}</span>
      {row.is_brand && <Tag>You</Tag>}
    </span>
  )
}

const HEAD = ['Domain', 'Authority', 'Referring domains', 'Backlinks', 'Follow links']
const CELL = 'px-4 py-3 text-right tabular-nums'

interface LineProps {
  row: CompareRow
  index: number
  nav: BacklinkNav
}

function Line({ row, index, nav }: LineProps): JSX.Element {
  const open = (tab: 'domains' | 'backlinks', filters: Record<string, string> = {}): string =>
    nav.href({ tab, domain: row.domain, filters })
  const { follow } = followSplit(row)
  const share = row.summary.backlinks ? Math.round((follow / row.summary.backlinks) * 100) : 0
  return (
    <tr
      className={`border-b border-[var(--cat-border)] last:border-0 ${row.is_brand ? 'bg-[#2563EB]/[0.05]' : ''}`}
    >
      <td className="px-4 py-3">
        <DomainLabel row={row} index={index} />
      </td>
      <td className={`${CELL} font-semibold text-[var(--cat-ink)]`}>{row.summary.authority}</td>
      <td className={CELL}>
        <NavLink href={open('domains')}>{formatCount(row.summary.referring_domains)}</NavLink>
      </td>
      <td className={CELL}>
        <NavLink href={open('backlinks')}>{formatCount(row.summary.backlinks)}</NavLink>
      </td>
      <td className={CELL}>
        <NavLink href={open('backlinks', { follow: 'follow' })}>{formatCount(follow)}</NavLink>
        <span className="ml-1.5 text-[12px] text-[var(--cat-ink-3)]">{share}%</span>
      </td>
    </tr>
  )
}

/** The headline numbers side by side; counts open that domain's lists. */
export function CompareTable({ rows, nav }: { rows: CompareRow[]; nav: BacklinkNav }): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-y border-[var(--cat-border)] bg-[var(--cat-hover)] text-[12px] text-[var(--cat-ink-3)]">
            {HEAD.map((h, i) => (
              <th
                key={h}
                scope="col"
                className={`px-4 py-2.5 font-medium ${i ? 'text-right' : 'text-left'}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <Line key={r.domain} row={r} index={i} nav={nav} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

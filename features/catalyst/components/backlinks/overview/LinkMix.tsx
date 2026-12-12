'use client'

import Link from 'next/link'

import type { CompareRow } from '@/lib/api/backlinkExplorer'

import type { BacklinkNav } from '../explorer/useBacklinkNav'
import { formatCount } from '../profile/profile-format'

import { followSplit, typeSplit } from './compare-format'

interface Part {
  label: string
  value: number
  color: string
  filters: Record<string, string>
}

function Bar({
  parts,
  nav,
  domain,
}: {
  parts: Part[]
  nav: BacklinkNav
  domain: string
}): JSX.Element {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  return (
    <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-[var(--cat-track)]">
      {parts.map(p =>
        p.value > 0 ? (
          <Link
            key={p.label}
            href={nav.href({ tab: 'backlinks', domain, filters: p.filters })}
            scroll={false}
            title={`${p.label}: ${formatCount(p.value)}`}
            className="h-full first:rounded-l-full last:rounded-r-full hover:opacity-80"
            style={{ width: `${(p.value / total) * 100}%`, background: p.color }}
          />
        ) : null,
      )}
    </div>
  )
}

interface MixProps {
  title: string
  rows: CompareRow[]
  nav: BacklinkNav
  parts: (row: CompareRow) => Part[]
}

function Mix({ title, rows, nav, parts }: MixProps): JSX.Element {
  const legend = rows[0] ? parts(rows[0]) : []
  return (
    <div className="flex-1 rounded-xl border border-[var(--cat-card-border)] p-4">
      <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">{title}</h3>
      <div className="mt-2 flex flex-wrap gap-3 text-[12px] text-[var(--cat-ink-2)]">
        {legend.map(p => (
          <span key={p.label} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
            {p.label}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2.5">
        {rows.map(r => (
          <div
            key={r.domain}
            className="grid grid-cols-[120px_1fr] items-center gap-3 text-[12.5px]"
          >
            <span className="truncate text-[var(--cat-ink-2)]">{r.domain}</span>
            <Bar parts={parts(r)} nav={nav} domain={r.domain} />
          </div>
        ))}
      </div>
    </div>
  )
}

const typeParts = (r: CompareRow): Part[] => [
  { label: 'Text', value: typeSplit(r).text, color: '#3B82F6', filters: { kind: 'text' } },
  { label: 'Image', value: typeSplit(r).image, color: '#93C5FD', filters: { kind: 'image' } },
]

const followParts = (r: CompareRow): Part[] => [
  {
    label: 'Follow',
    value: followSplit(r).follow,
    color: '#8B5CF6',
    filters: { follow: 'follow' },
  },
  {
    label: 'Nofollow, sponsored, UGC',
    value: followSplit(r).other,
    color: '#C4B5FD',
    filters: { follow: 'nofollow' },
  },
]

/** Link types and link attributes per domain; each segment opens those backlinks. */
export function LinkMix({ rows, nav }: { rows: CompareRow[]; nav: BacklinkNav }): JSX.Element {
  return (
    <div className="flex flex-col gap-4 md:flex-row">
      <Mix title="Backlink types" rows={rows} nav={nav} parts={typeParts} />
      <Mix title="Link attributes" rows={rows} nav={nav} parts={followParts} />
    </div>
  )
}

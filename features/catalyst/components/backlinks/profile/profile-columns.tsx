import type { ReactNode } from 'react'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { BLUE, NEG } from '@/features/catalyst/constants'
import type { ProfileTableKind } from '@/lib/api/backlinkProfile'

import { displayUrl, formatCount, shortDate } from './profile-format'

/** Column definitions for the Profile tables: value drives sort, filter and CSV; render drives the cell. */

export type Cell = string | number | boolean | null

export interface Column {
  key: string
  label: string
  numeric?: boolean
  /** The value used for sorting, filtering and CSV. */
  value: (row: Record<string, Cell>) => Cell
  render?: (row: Record<string, Cell>) => ReactNode
}

function Authority({ value }: { value: number }): JSX.Element {
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span className="h-1 w-8 overflow-hidden rounded-full bg-[var(--cat-track)]" aria-hidden>
        <span
          className="block h-full rounded-full"
          style={{ width: `${value}%`, background: BLUE }}
        />
      </span>
      <span className="w-6 text-right">{value}</span>
    </span>
  )
}

function Site({ domain, href, sub }: { domain: string; href: string; sub?: string }): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <SiteFavicon domain={domain} size={16} />
      <span className="min-w-0">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="block truncate font-medium text-[var(--cat-ink)] hover:underline"
        >
          {sub ? displayUrl(href) : domain}
        </a>
        {sub && <span className="block truncate text-[11px] text-[var(--cat-ink-3)]">{sub}</span>}
      </span>
    </span>
  )
}

export const COLUMNS: Record<ProfileTableKind, Column[]> = {
  domains: [
    {
      key: 'domain',
      label: 'Domain',
      value: r => r.domain,
      render: r => <Site domain={String(r.domain)} href={`https://${r.domain}`} />,
    },
    { key: 'backlinks', label: 'Backlinks', numeric: true, value: r => r.backlinks },
    { key: 'linking_pages', label: 'Linking pages', numeric: true, value: r => r.linking_pages },
    {
      key: 'authority',
      label: 'Domain authority',
      numeric: true,
      value: r => r.authority,
      render: r => <Authority value={Number(r.authority)} />,
    },
    { key: 'spam', label: 'Spam', numeric: true, value: r => r.spam },
    {
      key: 'first_seen',
      label: 'First seen',
      numeric: true,
      value: r => r.first_seen,
      render: r => shortDate(r.first_seen as string | null),
    },
    { key: 'broken_links', label: 'Broken links', numeric: true, value: r => r.broken_links },
  ],
  links: [
    {
      key: 'url_from',
      label: 'Linking page',
      value: r => r.url_from,
      render: r => (
        <Site
          domain={String(r.domain_from)}
          href={String(r.url_from)}
          sub={`→ ${displayUrl(String(r.url_to))}`}
        />
      ),
    },
    {
      key: 'anchor',
      label: 'Anchor',
      value: r => r.anchor,
      render: r => (
        <span className="block max-w-[220px] truncate" title={String(r.anchor)}>
          {r.anchor ? String(r.anchor) : <span className="text-[var(--cat-ink-3)]">(no text)</span>}
        </span>
      ),
    },
    {
      key: 'dofollow',
      label: 'Type',
      value: r => (r.dofollow ? 'Follow' : 'Nofollow'),
      render: r => (
        <span className={r.dofollow ? 'text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]'}>
          {r.dofollow ? 'Follow' : 'Nofollow'}
          {r.is_broken ? (
            <span className="ml-1.5 text-[11px] font-medium" style={{ color: NEG }}>
              Broken
            </span>
          ) : null}
        </span>
      ),
    },
    {
      key: 'authority',
      label: 'Domain authority',
      numeric: true,
      value: r => r.authority,
      render: r => <Authority value={Number(r.authority)} />,
    },
    { key: 'spam', label: 'Spam', numeric: true, value: r => r.spam },
    {
      key: 'first_seen',
      label: 'First seen',
      numeric: true,
      value: r => r.first_seen,
      render: r => shortDate(r.first_seen as string | null),
    },
  ],
  pages: [
    {
      key: 'page',
      label: 'Page',
      value: r => r.page,
      render: r => {
        const url = String(r.page)
        const host = displayUrl(url).split('/')[0] ?? ''
        return <Site domain={host} href={url} sub={host} />
      },
    },
    {
      key: 'referring_domains',
      label: 'Referring domains',
      numeric: true,
      value: r => r.referring_domains,
    },
    { key: 'backlinks', label: 'Backlinks', numeric: true, value: r => r.backlinks },
    {
      key: 'authority',
      label: 'Page authority',
      numeric: true,
      value: r => r.authority,
      render: r => <Authority value={Number(r.authority)} />,
    },
    { key: 'broken_links', label: 'Broken links', numeric: true, value: r => r.broken_links },
  ],
}

export const DEFAULT_SORT: Record<ProfileTableKind, string> = {
  domains: 'authority',
  links: 'authority',
  pages: 'referring_domains',
}

export function compare(a: Cell, b: Cell): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a ?? '').localeCompare(String(b ?? ''))
}

/** A cell's display when the column has no custom render. */
export function cellText(column: Column, row: Record<string, Cell>): ReactNode {
  if (column.render) return column.render(row)
  const v = column.value(row)
  return typeof v === 'number' ? formatCount(v) : String(v ?? '')
}

'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { SITE_PILL } from '@/features/catalyst/components/SitePill'
import type { BacklinkRow } from '@/lib/api/backlinkExplorer'

import { shortDate } from '../profile/profile-format'

import { FilterSelect, FilterToggle, pageAddress, readable, shortUrl, Tag } from './ExplorerBits'
import { ExplorerPanel } from './ExplorerPanel'
import type { ExplorerColumn } from './ExplorerTable'
import { NavLink, OpenLink } from './NavLink'
import type { BacklinkNav } from './useBacklinkNav'

function tagsOf(row: BacklinkRow): string[] {
  const rel = row.attributes.filter(a => ['nofollow', 'sponsored', 'ugc'].includes(a))
  const image = row.kind === 'image' ? ['Image'] : []
  return !row.dofollow && rel.length === 0 ? [...image, 'nofollow'] : [...image, ...rel]
}

function LinkTags({ row }: { row: BacklinkRow }): JSX.Element | null {
  const tags = tagsOf(row)
  if (tags.length === 0 && !row.is_new && !row.is_lost) return null
  return (
    <span className="mt-1 flex flex-wrap gap-1">
      {row.is_new && <Tag tone="good">New</Tag>}
      {row.is_lost && <Tag tone="bad">Lost</Tag>}
      {tags.map(tag => (
        <Tag key={tag}>{tag}</Tag>
      ))}
    </span>
  )
}

/** The linking site as a pill; click it to see only that site's links. */
function siteColumn(nav: BacklinkNav): ExplorerColumn<BacklinkRow> {
  return {
    key: 'site',
    label: 'Site',
    render: r => (
      <Link
        href={nav.href({ tab: 'backlinks', filters: { from: r.domain_from } })}
        scroll={false}
        title={`Show links from ${r.domain_from}`}
        className={`${SITE_PILL} transition-colors hover:bg-[var(--cat-border)]`}
      >
        <SiteFavicon domain={r.domain_from} size={16} />
        {r.domain_from.replace(/^www\./, '')}
      </Link>
    ),
    csv: r => r.domain_from,
  }
}

function sourceColumn(): ExplorerColumn<BacklinkRow> {
  return {
    key: 'source',
    label: 'Source page',
    render: r => (
      <span className="block min-w-[168px]">
        <span className="mr-0.5 font-semibold">{readable(r.title || pageAddress(r.url_from))}</span>
        <span className="inline-flex align-middle">
          <OpenLink url={r.url_from} label="this page" />
        </span>
        <LinkTags row={r} />
      </span>
    ),
    csv: r => r.url_from,
  }
}

function linkColumns(nav: BacklinkNav): ExplorerColumn<BacklinkRow>[] {
  return [
    {
      key: 'anchor',
      label: 'Anchor',
      render: r => (
        <span className="block min-w-[104px]">
          {r.anchor ? (
            <NavLink quiet href={nav.href({ tab: 'anchors', filters: { q: r.anchor } })}>
              {readable(r.anchor)}
            </NavLink>
          ) : (
            <span className="text-[var(--cat-ink-3)]">Empty anchor</span>
          )}
        </span>
      ),
      csv: r => r.anchor,
    },
    {
      key: 'target',
      label: 'Linking to',
      render: r => (
        <span className="block min-w-[120px]">
          <NavLink quiet href={nav.href({ tab: 'pages', filters: { q: shortUrl(r.url_to) } })}>
            {readable(pageAddress(r.url_to))}
          </NavLink>
        </span>
      ),
      csv: r => r.url_to,
    },
  ]
}

const muted = (text: ReactNode): JSX.Element => (
  <span className="text-[var(--cat-ink-3)]">{text}</span>
)

const NUMBERS: ExplorerColumn<BacklinkRow>[] = [
  {
    key: 'authority',
    label: 'Site authority',
    numeric: true,
    sort: 'authority',
    render: r => <span className="font-semibold">{r.authority}</span>,
    csv: r => r.authority,
  },
  {
    key: 'page_authority',
    label: 'Page authority',
    numeric: true,
    sort: 'page_authority',
    render: r => muted(r.page_authority),
    csv: r => r.page_authority,
  },
  {
    key: 'first_seen',
    label: 'First seen',
    numeric: true,
    sort: 'newest',
    render: r => shortDate(r.first_seen),
    csv: r => r.first_seen ?? '',
  },
  {
    key: 'last_seen',
    label: 'Last seen',
    numeric: true,
    extra: true,
    render: r => muted(shortDate(r.last_seen)),
    csv: r => r.last_seen ?? '',
  },
]

/** Exported for tests. */
export function columns(nav: BacklinkNav): ExplorerColumn<BacklinkRow>[] {
  return [siteColumn(nav), sourceColumn(), ...linkColumns(nav), ...NUMBERS]
}

const STATUS = [
  { value: '', label: 'Live links' },
  { value: 'new', label: 'New links' },
  { value: 'lost', label: 'Lost links' },
]
const FOLLOW = [
  { value: '', label: 'Follow + nofollow' },
  { value: 'follow', label: 'Follow' },
  { value: 'nofollow', label: 'Nofollow' },
]
const KIND = [
  { value: '', label: 'All types' },
  { value: 'text', label: 'Text' },
  { value: 'image', label: 'Image' },
]

function Controls({ nav }: { nav: BacklinkNav }): JSX.Element {
  const f = nav.filters
  return (
    <>
      <FilterSelect
        label="Status"
        value={f.status ?? ''}
        options={STATUS}
        onChange={status => nav.setFilters({ status })}
      />
      <FilterSelect
        label="Follow"
        value={f.follow ?? ''}
        options={FOLLOW}
        onChange={follow => nav.setFilters({ follow })}
      />
      <FilterSelect
        label="Type"
        value={f.kind ?? ''}
        options={KIND}
        onChange={kind => nav.setFilters({ kind })}
      />
      <FilterToggle
        label="One per domain"
        checked={f.per_domain === '1'}
        onChange={on => nav.setFilters({ per_domain: on ? '1' : undefined })}
      />
    </>
  )
}

/** Backlinks tab: every link to the chosen domain, filterable and linked to the other tabs. */
export function BacklinksExplorer(): JSX.Element {
  return (
    <ExplorerPanel<'backlinks', BacklinkRow>
      section="backlinks"
      columns={columns}
      searchPlaceholder="Search source URLs"
      controls={nav => <Controls nav={nav} />}
      emptyHint="No backlinks match these filters."
      centered
    />
  )
}

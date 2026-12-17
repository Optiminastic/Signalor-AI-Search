'use client'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { BacklinkRow } from '@/lib/api/backlinkExplorer'

import { shortDate } from '../profile/profile-format'

import { FilterSelect, FilterToggle, readable, shortUrl, Tag } from './ExplorerBits'
import { ExplorerPanel } from './ExplorerPanel'
import type { ExplorerColumn } from './ExplorerTable'
import { NavLink, OpenLink } from './NavLink'
import type { BacklinkNav } from './useBacklinkNav'

function LinkTags({ row }: { row: BacklinkRow }): JSX.Element {
  const rel = row.attributes.filter(a => ['nofollow', 'sponsored', 'ugc'].includes(a))
  return (
    <span className="mt-1 flex flex-wrap gap-1">
      {row.is_new && <Tag tone="good">New</Tag>}
      {row.is_lost && <Tag tone="bad">Lost</Tag>}
      {row.kind === 'image' && <Tag>Image</Tag>}
      {!row.dofollow && rel.length === 0 && <Tag>nofollow</Tag>}
      {rel.map(a => (
        <Tag key={a}>{a}</Tag>
      ))}
    </span>
  )
}

function sourceColumn(nav: BacklinkNav): ExplorerColumn<BacklinkRow> {
  return {
    key: 'source',
    label: 'Source page',
    render: r => (
      <span className="block min-w-[260px]">
        <span className="flex items-center gap-1.5">
          <SiteFavicon domain={r.domain_from} size={14} />
          <NavLink href={nav.href({ tab: 'backlinks', filters: { from: r.domain_from } })}>
            {r.domain_from}
          </NavLink>
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-[12.5px] text-[var(--cat-ink-2)]">
          <span>{readable(r.title || shortUrl(r.url_from))}</span>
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
      render: r =>
        r.anchor ? (
          <NavLink href={nav.href({ tab: 'anchors', filters: { q: r.anchor } })}>
            {readable(r.anchor)}
          </NavLink>
        ) : (
          <span className="text-[var(--cat-ink-3)] italic">Empty anchor</span>
        ),
      csv: r => r.anchor,
    },
    {
      key: 'target',
      label: 'Linking to',
      render: r => (
        <NavLink href={nav.href({ tab: 'pages', filters: { q: shortUrl(r.url_to) } })}>
          {readable(shortUrl(r.url_to))}
        </NavLink>
      ),
      csv: r => r.url_to,
    },
  ]
}

function numberColumns(): ExplorerColumn<BacklinkRow>[] {
  return [
    {
      key: 'authority',
      label: 'Site authority',
      numeric: true,
      sort: 'authority',
      render: r => r.authority,
      csv: r => r.authority,
    },
    {
      key: 'page_authority',
      label: 'Page authority',
      numeric: true,
      sort: 'page_authority',
      render: r => r.page_authority,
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
      render: r => shortDate(r.last_seen),
      csv: r => r.last_seen ?? '',
    },
  ]
}

function columns(nav: BacklinkNav): ExplorerColumn<BacklinkRow>[] {
  return [
    sourceColumn(nav),
    ...numberColumns().slice(0, 2),
    ...linkColumns(nav),
    ...numberColumns().slice(2),
  ]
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
    />
  )
}

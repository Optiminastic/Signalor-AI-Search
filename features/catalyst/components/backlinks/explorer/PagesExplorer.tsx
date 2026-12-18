'use client'

import type { IndexedPageRow } from '@/lib/api/backlinkExplorer'

import { formatCount, shortDate } from '../profile/profile-format'

import { FilterToggle, readable, shortUrl, Tag } from './ExplorerBits'
import { ExplorerPanel } from './ExplorerPanel'
import { numericColumn, type ExplorerColumn } from './ExplorerTable'
import { NavLink, OpenLink } from './NavLink'
import type { BacklinkNav } from './useBacklinkNav'

function PageCell({ row }: { row: IndexedPageRow }): JSX.Element {
  const broken = row.status !== null && row.status >= 400
  return (
    <span className="block min-w-[280px]">
      <span className="flex flex-wrap items-center gap-1.5">
        <span className="font-medium">{readable(row.title || shortUrl(row.page))}</span>
        <OpenLink url={row.page} label="this page" />
        {broken && <Tag tone="bad">{`Broken · ${row.status}`}</Tag>}
      </span>
    </span>
  )
}

const PAGE_COLUMN: ExplorerColumn<IndexedPageRow> = {
  key: 'page',
  label: 'Title and URL',
  render: r => <PageCell row={r} />,
  csv: r => r.page,
}

function columns(nav: BacklinkNav): ExplorerColumn<IndexedPageRow>[] {
  const linksTo = (page: string, perDomain: boolean): string =>
    nav.href({
      tab: 'backlinks',
      filters: perDomain ? { to: page, per_domain: '1' } : { to: page },
    })
  return [
    PAGE_COLUMN,
    numericColumn<IndexedPageRow>({
      key: 'backlinks',
      label: 'Backlinks',
      sort: 'backlinks',
      get: r => r.backlinks,
      render: r => <NavLink href={linksTo(r.page, false)}>{formatCount(r.backlinks)}</NavLink>,
    }),
    numericColumn<IndexedPageRow>({
      key: 'domains',
      label: 'Domains',
      sort: 'domains',
      get: r => r.domains,
      render: r => <NavLink href={linksTo(r.page, true)}>{formatCount(r.domains)}</NavLink>,
    }),
    numericColumn<IndexedPageRow>({
      key: 'external',
      label: 'External links',
      get: r => r.external_links,
    }),
    numericColumn<IndexedPageRow>({
      key: 'internal',
      label: 'Internal links',
      get: r => r.internal_links,
    }),
    numericColumn<IndexedPageRow>({
      key: 'checked',
      label: 'Last checked',
      get: r => r.checked_on,
      render: r => shortDate(r.checked_on),
    }),
  ]
}

/** Indexed pages tab: the site's pages that other sites link to; broken ones flagged. */
export function PagesExplorer(): JSX.Element {
  return (
    <ExplorerPanel<'pages', IndexedPageRow>
      section="pages"
      columns={columns}
      searchPlaceholder="Search pages"
      controls={nav => (
        <FilterToggle
          label="Broken pages"
          checked={nav.filters.broken === '1'}
          onChange={on => nav.setFilters({ broken: on ? '1' : undefined })}
        />
      )}
      emptyHint="No pages match these filters."
    />
  )
}

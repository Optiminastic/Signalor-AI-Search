'use client'

import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { ReferringRow } from '@/lib/api/backlinkExplorer'

import { formatCount, shortDate } from '../profile/profile-format'

import { FilterSelect } from './ExplorerBits'
import { ExplorerPanel } from './ExplorerPanel'
import { numericColumn, type ExplorerColumn } from './ExplorerTable'
import { ExternalUrl, NavLink } from './NavLink'
import type { BacklinkNav } from './useBacklinkNav'

export const BAND_OPTIONS = [
  { value: '', label: 'Any authority' },
  { value: '81-100', label: 'Authority 81–100' },
  { value: '61-80', label: 'Authority 61–80' },
  { value: '41-60', label: 'Authority 41–60' },
  { value: '21-40', label: 'Authority 21–40' },
  { value: '0-20', label: 'Authority 0–20' },
]

function domainColumn(fromHref: (d: string) => string): ExplorerColumn<ReferringRow> {
  return {
    key: 'domain',
    label: 'Referring domain',
    render: r => (
      <span className="flex min-w-[220px] items-center gap-2">
        <SiteFavicon domain={r.domain} size={16} />
        <span className="flex flex-col">
          <NavLink href={fromHref(r.domain)}>{r.domain}</NavLink>
          <ExternalUrl url={`https://${r.domain}`}>Open site</ExternalUrl>
        </span>
      </span>
    ),
    csv: r => r.domain,
  }
}

function columns(nav: BacklinkNav): ExplorerColumn<ReferringRow>[] {
  const fromHref = (d: string): string => nav.href({ tab: 'backlinks', filters: { from: d } })
  return [
    domainColumn(fromHref),
    numericColumn<ReferringRow>({
      key: 'authority',
      label: 'Authority',
      sort: 'authority',
      get: r => r.authority,
    }),
    {
      key: 'backlinks',
      label: 'Backlinks',
      numeric: true,
      sort: 'backlinks',
      render: r => <NavLink href={fromHref(r.domain)}>{formatCount(r.backlinks)}</NavLink>,
      csv: r => r.backlinks,
    },
    numericColumn<ReferringRow>({ key: 'spam', label: 'Spam score', get: r => r.spam }),
    numericColumn<ReferringRow>({
      key: 'first_seen',
      label: 'First seen',
      sort: 'newest',
      get: r => r.first_seen,
      render: r => shortDate(r.first_seen),
    }),
  ]
}

/** Referring domains tab: each site linking here, linked to its backlinks. */
export function DomainsExplorer(): JSX.Element {
  return (
    <ExplorerPanel<'domains', ReferringRow>
      section="domains"
      columns={columns}
      searchPlaceholder="Search domains"
      controls={nav => (
        <FilterSelect
          label="Authority"
          value={nav.filters.band ?? ''}
          options={BAND_OPTIONS}
          onChange={band => nav.setFilters({ band })}
        />
      )}
      emptyHint="No referring domains match these filters."
    />
  )
}

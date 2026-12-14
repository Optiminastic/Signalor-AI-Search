'use client'

import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import type { MarketplaceQuery, MarketplaceSort } from '@/lib/api/marketplace'
import { Search } from '@/lib/icons'

import { AUTHORITY_OPTIONS, LINK_TYPE_OPTIONS, SORT_OPTIONS } from './marketplace-format'

interface MarketplaceFiltersProps {
  query: MarketplaceQuery
  niches: string[]
  onChange: (patch: Partial<MarketplaceQuery>) => void
}

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
}

function SearchBox({ value, onChange }: SearchBoxProps): JSX.Element {
  return (
    <label className="relative inline-flex min-w-[220px] flex-1">
      <Search
        size={14}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--cat-ink-3)]"
      />
      <input
        aria-label="Search domains"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Search domains"
        className="h-[34px] w-full rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] pr-3 pl-8 text-[13px] text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]"
      />
    </label>
  )
}

/** Search, niche, link type, authority and sort, in one row above the table. */
export function MarketplaceFilters({
  query,
  niches,
  onChange,
}: MarketplaceFiltersProps): JSX.Element {
  const nicheOptions = [
    { value: '', label: 'All niches' },
    ...niches.map(n => ({ value: n, label: n })),
  ]
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchBox value={query.q ?? ''} onChange={q => onChange({ q })} />
      <ToolbarSelect
        label="Niche"
        value={query.niche ?? ''}
        options={nicheOptions}
        onChange={v => onChange({ niche: v })}
      />
      <ToolbarSelect
        label="Link type"
        value={query.link_type ?? ''}
        options={LINK_TYPE_OPTIONS}
        onChange={v => onChange({ link_type: v })}
      />
      <ToolbarSelect
        label="Authority"
        value={query.min_authority ? String(query.min_authority) : ''}
        options={AUTHORITY_OPTIONS}
        onChange={v => onChange({ min_authority: v ? Number(v) : undefined })}
      />
      <ToolbarSelect<MarketplaceSort>
        label="Sort"
        value={query.sort ?? 'authority'}
        options={SORT_OPTIONS}
        onChange={v => onChange({ sort: v })}
      />
    </div>
  )
}

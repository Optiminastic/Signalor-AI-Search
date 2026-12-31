'use client'

import { Switch } from '@/components/base/switch/switch'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import type { MarketplaceFacets } from '@/lib/api/marketplace'

import { FilterGroup } from './FilterGroup'
import {
  activeCount,
  countryOptions,
  nicheOptions,
  EMPTY_FACETS,
  selectedValues,
  spamOptions,
  toggled,
} from './market-query'
import { AUTHORITY_OPTIONS } from './marketplace-format'

interface FilterPanelProps {
  filters: Record<string, string>
  facets: MarketplaceFacets | undefined
  onChange: (patch: Record<string, string | undefined>) => void
}

type GroupsProps = FilterPanelProps & { facets: MarketplaceFacets }

const CLEARED = {
  niche: undefined,
  country: undefined,
  spam: undefined,
  cited: undefined,
  type: undefined,
  da: undefined,
}

/** Placement is worth a filter only when the catalogue has more than one kind. */
function PlacementGroup({ filters, facets, onChange }: GroupsProps): JSX.Element | null {
  const { type } = filters
  if (facets.link_type.length < 2 && !type) return null
  return (
    <FilterGroup
      title="Placement"
      options={facets.link_type}
      selected={type ? [type] : []}
      onToggle={next => onChange({ type: next === type ? undefined : next })}
    />
  )
}

/** The groups where several choices can be ticked at once. */
function Groups({ filters, facets, onChange }: GroupsProps): JSX.Element {
  const groups = [
    { key: 'spam', title: 'Spam score', options: spamOptions(facets.spam) },
    { key: 'niche', title: 'Niche', options: nicheOptions(facets.niche) },
    { key: 'country', title: 'Country', options: countryOptions(facets.country) },
  ] as const
  return (
    <>
      {groups.map(({ key, title, options }) => (
        <FilterGroup
          key={key}
          title={title}
          options={options}
          selected={selectedValues(filters, key)}
          onToggle={value => onChange({ [key]: toggled(filters, key, value) })}
        />
      ))}
    </>
  )
}

/** AI cites this site, DA, spam score, niche, country and placement. */
export function FilterPanel({ filters, facets, onChange }: FilterPanelProps): JSX.Element {
  const known = facets ?? EMPTY_FACETS
  return (
    <div className="flex flex-col gap-3.5">
      <Switch
        size="sm"
        isSelected={filters.cited === '1'}
        onChange={on => onChange({ cited: on ? '1' : undefined })}
      >
        AI cites this site ({known.cited})
      </Switch>
      <ToolbarSelect
        label="Domain authority"
        value={filters.da ?? ''}
        options={AUTHORITY_OPTIONS}
        onChange={da => onChange({ da: da || undefined })}
      />
      <Groups filters={filters} facets={known} onChange={onChange} />
      <PlacementGroup filters={filters} facets={known} onChange={onChange} />
      {activeCount(filters) > 0 && (
        <button
          type="button"
          onClick={() => onChange(CLEARED)}
          className="self-start text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:underline"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}

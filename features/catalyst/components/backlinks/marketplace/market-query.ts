import type {
  FacetOption,
  MarketplaceFacets,
  MarketplacePageSize,
  MarketplaceQuery,
  MarketplaceSort,
} from '@/lib/api/marketplace'

import { SORT_OPTIONS } from './marketplace-format'

/**
 * The marketplace keeps its filters in the page address, so Back returns to the same list
 * and a filtered list can be shared. `site` is the open site; everything else is a filter.
 */
type Filters = Record<string, string>

/** The groups that hold several values, and what an address with nothing in them means: all. */
export const MULTI_GROUPS = ['spam', 'niche', 'country'] as const
export type MultiGroup = (typeof MULTI_GROUPS)[number]

/** Before the first answer arrives. */
export const EMPTY_FACETS: MarketplaceFacets = {
  niche: [],
  country: [],
  spam: [],
  link_type: [],
  cited: 0,
}

const NO_COUNTRY = 'none'
const SPAM_LABELS: Record<string, string> = {
  low: '3% or less',
  high: '4% or more',
  unknown: 'Not known',
}
const SPAM_ORDER = Object.keys(SPAM_LABELS)

export function selectedValues(filters: Filters, group: string): string[] {
  return (filters[group] ?? '').split(',').filter(Boolean)
}

/** The group's new value with one choice switched, or undefined when nothing is left. */
export function toggled(filters: Filters, group: string, value: string): string | undefined {
  const now = selectedValues(filters, group)
  const next = now.includes(value) ? now.filter(v => v !== value) : [...now, value]
  return next.join(',') || undefined
}

function sortOf(value: string | undefined): MarketplaceSort {
  return SORT_OPTIONS.find(o => o.value === value)?.value ?? 'authority'
}

export function toQuery(filters: Filters): MarketplaceQuery {
  const size: MarketplacePageSize = filters.size === '50' ? 50 : 25
  return {
    q: filters.q,
    niche: filters.niche,
    country: filters.country,
    spam: filters.spam,
    cited: filters.cited,
    link_type: filters.type,
    min_authority: Number(filters.da) || undefined,
    sort: sortOf(filters.sort),
    page: Math.max(1, Math.floor(Number(filters.page)) || 1),
    page_size: size,
  }
}

/** How many filters are on, for the phone's "Filters" button. */
export function activeCount(filters: Filters): number {
  const many = MULTI_GROUPS.reduce((n, group) => n + selectedValues(filters, group).length, 0)
  return many + ['cited', 'type', 'da'].filter(key => filters[key]).length
}

/** "IN" -> "India". Blank (nobody confirmed it) -> "Not confirmed". */
export function countryName(code: string): string {
  if (!code || code === NO_COUNTRY) return 'Not confirmed'
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

const ACRONYMS = new Set([
  'ai',
  'seo',
  'cbd',
  'vpn',
  'b2b',
  'diy',
  'saas',
  'it',
  'crm',
  'tv',
  'xr',
  '3d',
])

/** Niches are stored in lower case: "home & garden" -> "Home & Garden", "seo" -> "SEO". */
export function nicheName(niche: string): string {
  return niche
    .split(' ')
    .map(w =>
      ACRONYMS.has(w.toLowerCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1),
    )
    .join(' ')
}

export function nicheOptions(options: FacetOption[]): FacetOption[] {
  return options.map(o => ({ ...o, label: nicheName(o.label) }))
}

export function spamOptions(options: FacetOption[]): FacetOption[] {
  return SPAM_ORDER.flatMap(value => {
    const found = options.find(o => o.value === value)
    return found ? [{ ...found, label: SPAM_LABELS[value] }] : []
  })
}

/** Named, biggest first as the server sends them, so a large "Not confirmed" group isn't hidden. */
export function countryOptions(options: FacetOption[]): FacetOption[] {
  return options.map(o => ({ ...o, label: countryName(o.value) }))
}

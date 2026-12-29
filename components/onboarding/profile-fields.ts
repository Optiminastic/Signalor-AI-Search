import type { BrandProfile, BrandProfileSections } from '@/lib/api/brand-profile'

import { toMarket } from './markets'
import {
  fromProductRows,
  parseProductRows,
  serializeProductRows,
  toProductRows,
} from './product-rows'

/** The brand profile as the onboarding form edits it: plain text per field. */
export interface ProfileValues {
  summary: string
  category: string
  /** One line per product with its link, see product-rows.ts. */
  products: string
  buyers: string
  markets: string
  differentiators: string
  /** One per line: "Name" or "Name, website". */
  competitors: string
}

export const EMPTY_PROFILE: ProfileValues = {
  summary: '',
  category: '',
  products: '',
  buyers: '',
  markets: '',
  differentiators: '',
  competitors: '',
}

/** How many of the profile's fields have something in them (for the completeness meter). */
export function filledFieldCount(values: ProfileValues): number {
  return Object.values(values).filter(v => v.trim() !== '').length
}

export const PROFILE_FIELD_COUNT = Object.keys(EMPTY_PROFILE).length

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function list(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
}

/** Split a field into items: one per line, or comma-separated on one line. */
export function items(value: string, byComma = false): string[] {
  const parts = byComma ? value.split(/[\n,]/) : value.split('\n')
  return parts.map(p => p.trim()).filter(Boolean)
}

function competitorLines(profile: BrandProfile): string {
  return profile.competitors
    .map(c => [text(c.name), text(c.url)].filter(Boolean).join(', '))
    .filter(Boolean)
    .join('\n')
}

/** The saved profile as form values. */
export function toValues(profile: BrandProfile): ProfileValues {
  const { identity, positioning, audience, canonical_facts: facts } = profile
  return {
    summary: text(identity.short_description),
    category: text(positioning.category) || text(identity.industry),
    products: serializeProductRows(toProductRows(list(facts.products), facts.product_links)),
    buyers: text(audience.primary_segment),
    markets: toMarket(list(audience.target_markets)[0] ?? ''),
    differentiators: list(positioning.differentiators).join('\n'),
    competitors: competitorLines(profile),
  }
}

function competitors(value: string): Record<string, string>[] {
  return items(value).map(line => {
    const [name, ...rest] = line.split(',')
    return { name: name.trim(), url: rest.join(',').trim() }
  })
}

/** The form's edits as profile sections, keeping every field the form doesn't show. */
export function toSections(values: ProfileValues, profile: BrandProfile): BrandProfileSections {
  return {
    identity: { ...profile.identity, short_description: values.summary.trim() },
    positioning: {
      ...profile.positioning,
      category: values.category.trim(),
      differentiators: items(values.differentiators),
    },
    audience: {
      ...profile.audience,
      primary_segment: values.buyers.trim(),
      target_markets: values.markets.trim() ? [values.markets.trim()] : [],
    },
    canonical_facts: {
      ...profile.canonical_facts,
      ...fromProductRows(parseProductRows(values.products)),
    },
    competitors: competitors(values.competitors),
  }
}

/** Where a draft came from. Counts are null on drafts saved before they were kept apart. */
export interface ProfileSources {
  urls: string[]
  websitePages: number | null
  searchResults: number | null
}

export function profileSources(profile: BrandProfile): ProfileSources {
  const { onboarding, website_pages: pages, search_results: results } = profile.sources
  return {
    urls: list(onboarding),
    websitePages: typeof pages === 'number' ? pages : null,
    searchResults: typeof results === 'number' ? results : null,
  }
}

function count(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? '' : 's'}`
}

/** What the profile was read from, saying so when the website itself wasn't. */
export function sourcesLabel(sources: ProfileSources): { text: string; siteRead: boolean } {
  const { urls, websitePages, searchResults } = sources
  if (urls.length === 0) return { text: "Couldn't read your website", siteRead: false }
  if (websitePages === null || searchResults === null) {
    return { text: `Read from ${count(urls.length, 'source')}`, siteRead: true }
  }
  const google = count(searchResults, 'Google result')
  if (websitePages === 0) {
    return { text: `Couldn't read your website. Filled from ${google}`, siteRead: false }
  }
  const site = `Read ${count(websitePages, 'website page')}`
  return { text: searchResults > 0 ? `${site} and ${google}` : site, siteRead: true }
}

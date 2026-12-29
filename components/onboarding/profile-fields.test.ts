import { describe, expect, it } from 'vitest'

import { brandProfileSchema } from '@/lib/api/brand-profile'

import {
  EMPTY_PROFILE,
  filledFieldCount,
  items,
  PROFILE_FIELD_COUNT,
  profileSources,
  sourcesLabel,
  toSections,
  toValues,
} from './profile-fields'

const PROFILE = brandProfileSchema.parse({
  identity: { name: 'LTM', url: 'https://ltm.com', short_description: 'IT services.' },
  positioning: { category: 'IT services', differentiators: ['AI-first'], one_liner: 'keep me' },
  audience: { primary_segment: 'Enterprises', target_markets: ['US', 'UK'] },
  canonical_facts: { products: ['Cloud'], country: 'IN' },
  competitors: [
    { name: 'Accenture', url: 'https://accenture.com' },
    { name: 'Infosys', url: '' },
  ],
  sources: { onboarding: ['https://ltm.com', 'https://ltm.com/about'] },
})

describe('onboarding brand profile fields', () => {
  it('shows the saved profile as editable text', () => {
    const v = toValues(PROFILE)
    expect(v.markets).toBe('United States')
    expect(v.competitors).toBe('Accenture, https://accenture.com\nInfosys')
  })

  it('round-trips edits and keeps fields the form does not show', () => {
    const values = { ...toValues(PROFILE), products: 'Cloud\n\n Data ', markets: 'India' }
    const s = toSections(values, PROFILE)
    expect(s.canonical_facts).toEqual({
      products: ['Cloud', 'Data'],
      product_links: {},
      country: 'IN',
    })
    expect(s.audience?.target_markets).toEqual(['India'])
    expect(s.positioning?.one_liner).toBe('keep me')
    expect(s.identity?.url).toBe('https://ltm.com')
    expect(s.competitors).toEqual([
      { name: 'Accenture', url: 'https://accenture.com' },
      { name: 'Infosys', url: '' },
    ])
  })

  it('splits items and lists the sources', () => {
    expect(items('a, b\nc', true)).toEqual(['a', 'b', 'c'])
    expect(profileSources(PROFILE).urls).toEqual(['https://ltm.com', 'https://ltm.com/about'])
  })
})

describe('sources label', () => {
  const label = (websitePages: number | null, searchResults: number | null, urls = ['x']) =>
    sourcesLabel({ urls, websitePages, searchResults })

  it('counts website pages and Google results apart', () => {
    expect(label(5, 8)).toEqual({
      text: 'Read 5 website pages and 8 Google results',
      siteRead: true,
    })
    expect(label(1, 0).text).toBe('Read 1 website page')
  })

  it('says when the website could not be read', () => {
    expect(label(0, 8)).toEqual({
      text: "Couldn't read your website. Filled from 8 Google results",
      siteRead: false,
    })
    expect(label(null, null, []).siteRead).toBe(false)
  })

  it('stays neutral for drafts saved before the counts were kept', () => {
    expect(label(null, null, ['a', 'b']).text).toBe('Read from 2 sources')
  })
})

describe('profile completeness', () => {
  it('counts only the fields with something in them', () => {
    expect(PROFILE_FIELD_COUNT).toBe(7)
    expect(filledFieldCount(EMPTY_PROFILE)).toBe(0)
    expect(filledFieldCount({ ...EMPTY_PROFILE, summary: ' x ', markets: '   ' })).toBe(1)
    expect(filledFieldCount(toValues(PROFILE))).toBe(PROFILE_FIELD_COUNT)
  })
})

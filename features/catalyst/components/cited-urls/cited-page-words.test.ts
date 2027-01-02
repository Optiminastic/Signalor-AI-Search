import { describe, expect, it } from 'vitest'

import {
  authorityText,
  enhancerQuery,
  freshnessText,
  relevancyText,
  retrievalText,
  signalRows,
  siteText,
} from '@/features/catalyst/components/cited-urls/cited-page-words'
import type { PageSignals } from '@/lib/api/cited-urls'

const SIGNALS: PageSignals = {
  title: 't',
  format: 'listicle',
  format_label: 'Listicle',
  updated: '2026-12-19',
  age_days: 9,
  words: 900,
  tables: 2,
  lists: 0,
  questions: 4,
  schema: ['Article'],
  noindex: false,
}

describe('cited page words', () => {
  it('says how fresh the page is', () => {
    expect(freshnessText(SIGNALS)).toBe('Updated 9 days ago')
    expect(freshnessText({ ...SIGNALS, age_days: 0 })).toBe('Updated today')
    expect(freshnessText({ ...SIGNALS, age_days: null })).toBe('No visible date')
  })

  it('gives each signal a plain verdict', () => {
    const rows = Object.fromEntries(signalRows(SIGNALS).map(r => [r.label, r]))
    expect(rows.Freshness.good).toBe(true)
    expect(rows.Lists).toMatchObject({ value: 'None', good: false })
    expect(rows['Structured data'].value).toBe('Article')
  })

  it('flags a stale, thin, noindex page', () => {
    const rows = signalRows({ ...SIGNALS, age_days: 400, words: 40, noindex: true })
    expect(rows.filter(r => !r.good).map(r => r.label)).toEqual(
      expect.arrayContaining(['Freshness', 'Text before JavaScript', 'Open to indexing']),
    )
  })

  it('summarises retrieval access', () => {
    expect(retrievalText({ allowed: [], blocked: [] })).toBe('')
    expect(retrievalText({ allowed: ['OAI-SearchBot'], blocked: [] })).toBe(
      'All AI retrieval bots allowed',
    )
    expect(retrievalText({ allowed: [], blocked: ['PerplexityBot'] })).toBe('Blocks PerplexityBot')
  })

  it('formats authority', () => {
    expect(authorityText(4.24)).toBe('Authority 4.2 / 10')
    expect(authorityText(null)).toBe('')
  })
})

describe('site, relevancy and the page to fix', () => {
  it('says how much of the site is cited', () => {
    expect(siteText({ pages: 3, citations: 12 })).toBe('3 pages of this site cited 12 times')
    expect(siteText({ pages: 1, citations: 1 })).toBe('1 page of this site cited 1 time')
    expect(siteText(null)).toBe('')
  })

  it('says how much of the prompt topics the page covers', () => {
    expect(relevancyText(80)).toBe('Covers 80% of the prompt topics')
    expect(relevancyText(null)).toBe('')
  })

  it('opens the enhancer on your page, when there is one', () => {
    expect(enhancerQuery('https://a.com/x?y=1')).toBe('?page=https%3A%2F%2Fa.com%2Fx%3Fy%3D1')
    expect(enhancerQuery('')).toBe('')
  })
})

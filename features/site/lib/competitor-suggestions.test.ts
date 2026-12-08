import { describe, expect, it } from 'vitest'

import { deriveBrand, summarizeCompetitors } from './competitor-suggestions'

describe('deriveBrand', () => {
  it('takes the first label of the host', () => {
    expect(deriveBrand('https://www.hubspot.com/pricing')).toBe('hubspot')
    expect(deriveBrand('notion.so')).toBe('notion')
  })
})

describe('summarizeCompetitors', () => {
  const suggestions = [
    'hubspot vs salesforce',
    'hubspot vs salesforce pricing',
    'salesforce vs hubspot',
    'hubspot vs zoho crm',
    'hubspot or mailchimp',
    'hubspot alternatives free',
    'hubspot login',
    'hubspot vs reddit',
    'hubspot vs salesforce', // duplicate from another seed
  ]

  it('counts the first real word after "vs", on either side', () => {
    const r = summarizeCompetitors(suggestions, 'hubspot')
    expect(r.rivals.map(x => [x.name, x.mentions])).toEqual([
      ['Salesforce', 3],
      ['Mailchimp', 1],
      ['Zoho', 1],
    ])
  })

  it('gives each rival its share of the comparison searches', () => {
    const r = summarizeCompetitors(suggestions, 'hubspot')
    expect(r.comparisonQueries).toBe(6)
    expect(r.rivals[0].sharePct).toBe(50)
    expect(r.totalSuggestions).toBe(8)
  })

  it('ignores generic words after "vs"', () => {
    const r = summarizeCompetitors(
      ['wikipedia vs printed books', 'wikipedia vs britannica', 'wikipedia vs academic journals'],
      'wikipedia',
    )
    expect(r.rivals.map(x => x.name)).toEqual(['Britannica'])
  })

  it('reports no rivals when nothing is compared', () => {
    const r = summarizeCompetitors(['tinybrand login', 'tinybrand pricing'], 'tinybrand')
    expect(r.rivals).toEqual([])
    expect(r.comparisonQueries).toBe(0)
    expect(r.you.sharePct).toBe(0)
  })
})

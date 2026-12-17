import { describe, expect, it } from 'vitest'

import { topicForCitedDomain, topicForCitedPage } from '@/features/catalyst/draft-topics'

describe('topicForCitedPage', () => {
  it('uses the prompt the page is cited for', () => {
    expect(
      topicForCitedPage({ kind: 'third_party', prompts: ['best crm for agencies', 'crm pricing'] }),
    ).toBe('best crm for agencies')
  })

  it('offers nothing for your own page, which already has Improve page', () => {
    expect(topicForCitedPage({ kind: 'owned', prompts: ['best crm'] })).toBeNull()
  })

  it('offers nothing when no prompt cites it', () => {
    expect(topicForCitedPage({ kind: 'competitor', prompts: [] })).toBeNull()
  })
})

describe('topicForCitedDomain', () => {
  it('asks for a comparison against a competitor', () => {
    expect(topicForCitedDomain({ domain: 'rival.com', isBrand: false, isCompetitor: true })).toBe(
      'Why choose us over rival.com',
    )
  })

  it('asks for the page behind an editorial citation on any other site', () => {
    expect(
      topicForCitedDomain({ domain: 'hfsresearch.com', isBrand: false, isCompetitor: false }),
    ).toBe('What hfsresearch.com is cited for in AI answers')
  })

  it('offers nothing for your own site', () => {
    expect(
      topicForCitedDomain({ domain: 'acme.com', isBrand: true, isCompetitor: false }),
    ).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'

import { topicForCitedPage } from '@/features/catalyst/draft-topics'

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

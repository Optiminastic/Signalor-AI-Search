import { describe, expect, it } from 'vitest'

import { buildFirstWins, hasFinishedDraft } from './first-wins'

const brandPath = (sub = ''): string => `/dashboard/acme/${sub}`

describe('buildFirstWins', () => {
  it('lists the three wins in order, all open for a new brand', () => {
    const wins = buildFirstWins({
      brandPath,
      botChecked: false,
      headingOrSchemaFixed: false,
      hasFinishedDraft: false,
    })
    expect(wins.map(w => w.id)).toEqual(['bot-check', 'fix-heading', 'draft-page'])
    expect(wins.every(w => !w.done)).toBe(true)
  })

  it('marks each win from its own signal', () => {
    const wins = buildFirstWins({
      brandPath,
      botChecked: true,
      headingOrSchemaFixed: false,
      hasFinishedDraft: true,
    })
    expect(wins.map(w => w.done)).toEqual([true, false, true])
  })

  it('links each win to the page that completes it', () => {
    const wins = buildFirstWins({
      brandPath,
      botChecked: false,
      headingOrSchemaFixed: false,
      hasFinishedDraft: false,
    })
    expect(wins.map(w => w.href)).toEqual([
      '/dashboard/acme/crawlers',
      '/dashboard/acme/actions',
      '/dashboard/acme/optimisation',
    ])
  })
})

describe('hasFinishedDraft', () => {
  it('counts ready and published drafts', () => {
    expect(hasFinishedDraft(['ready'])).toBe(true)
    expect(hasFinishedDraft(['queued', 'published'])).toBe(true)
  })

  it('ignores drafts that are still being written or failed', () => {
    expect(hasFinishedDraft(['queued', 'generating', 'failed'])).toBe(false)
    expect(hasFinishedDraft([])).toBe(false)
  })
})

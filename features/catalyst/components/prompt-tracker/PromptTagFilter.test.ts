import { describe, expect, it } from 'vitest'

import { FILTER_TAGS, matchesTagFilter } from './PromptTagFilter'

function prompt(intent: string, promptType: string): { intent: string; promptType: string } {
  return { intent, promptType }
}

describe('filter pills', () => {
  it('offers one Branded pill, not both Brand and Branded', () => {
    expect(FILTER_TAGS.filter(t => t.startsWith('brand'))).toEqual(['branded'])
  })
})

describe('matchesTagFilter', () => {
  it('shows everything when nothing is selected', () => {
    expect(matchesTagFilter(prompt('informational', 'organic'), [])).toBe(true)
  })

  it('Branded matches a prompt whose intent is brand', () => {
    expect(matchesTagFilter(prompt('brand', 'organic'), ['branded'])).toBe(true)
  })

  it('Branded matches a prompt whose type is branded', () => {
    expect(matchesTagFilter(prompt('informational', 'branded'), ['branded'])).toBe(true)
  })

  it('Branded leaves out prompts that do not name the brand', () => {
    expect(matchesTagFilter(prompt('informational', 'organic'), ['branded'])).toBe(false)
  })

  it('Branded and Competitive read as either of the two', () => {
    const filter = ['branded', 'competitive']
    expect(matchesTagFilter(prompt('informational', 'competitive'), filter)).toBe(true)
    expect(matchesTagFilter(prompt('brand', 'organic'), filter)).toBe(true)
    expect(matchesTagFilter(prompt('informational', 'organic'), filter)).toBe(false)
  })

  it('an intent and Branded must both hold', () => {
    const filter = ['transactional', 'branded']
    expect(matchesTagFilter(prompt('transactional', 'branded'), filter)).toBe(true)
    expect(matchesTagFilter(prompt('informational', 'branded'), filter)).toBe(false)
  })

  it('two intents read as either of the two', () => {
    const filter = ['informational', 'transactional']
    expect(matchesTagFilter(prompt('transactional', 'organic'), filter)).toBe(true)
  })
})

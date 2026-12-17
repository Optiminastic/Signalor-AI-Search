import { describe, expect, it, vi } from 'vitest'

import { answersJustLanded, invalidatePromptDerived } from '@/lib/prompt-derived'

describe('invalidatePromptDerived', () => {
  it('refreshes every query computed from the tracked prompts, for that brand', () => {
    const invalidateQueries = vi.fn()
    invalidatePromptDerived({ invalidateQueries }, 'acme')
    const keys = invalidateQueries.mock.calls.map(([arg]) => arg.queryKey)
    for (const name of [
      'overview-kpis',
      'overview',
      'prompt-coverage',
      'domains',
      'cited-domains',
      'cited-urls',
    ]) {
      expect(keys).toContainEqual(['catalyst', name, 'acme'])
    }
  })

  it('leaves the prompt list itself alone, which the caller already refreshed', () => {
    const invalidateQueries = vi.fn()
    invalidatePromptDerived({ invalidateQueries }, 'acme')
    const keys = invalidateQueries.mock.calls.map(([arg]) => arg.queryKey)
    expect(keys).not.toContainEqual(['catalyst', 'prompts', 'acme'])
  })
})

describe('answersJustLanded', () => {
  it('is true only when pending turns into done', () => {
    expect(answersJustLanded(true, false)).toBe(true)
    expect(answersJustLanded(true, true)).toBe(false)
    expect(answersJustLanded(false, false)).toBe(false)
    expect(answersJustLanded(false, true)).toBe(false)
  })

  it('is false on the first load, when nothing was pending before', () => {
    expect(answersJustLanded(undefined, false)).toBe(false)
  })
})

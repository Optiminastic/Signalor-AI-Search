import { describe, expect, it } from 'vitest'

import { hasMore } from './usePageTexts'

const pages = (n: number): string[] => Array.from({ length: n }, (_, i) => `https://a.co/${i}`)
const tried = (n: number): Record<string, { now: object; state: object; new: object }> =>
  Object.fromEntries(pages(n).map(url => [url, { now: {}, state: {}, new: {} }]))

describe('writing a long list in rounds', () => {
  it('goes on until every page was tried, even one that got no text', () => {
    expect(hasMore(pages(52), {})).toBe(true)
    expect(hasMore(pages(52), tried(32))).toBe(true)
    expect(hasMore(pages(52), tried(52))).toBe(false)
  })

  it('waits for the person after the automatic limit', () => {
    expect(hasMore(pages(400), tried(64))).toBe(true)
    expect(hasMore(pages(400), tried(96))).toBe(false)
  })
})

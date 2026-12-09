import { describe, expect, it } from 'vitest'

import { publicFindingCode } from './task-source'

describe('publicFindingCode', () => {
  it('hides Site Audit codes, which name the crawler behind a finding', () => {
    expect(publicFindingCode('sa:librecrawl:missing-h-tag')).toBe('')
    expect(publicFindingCode('sa:h1_multiple')).toBe('')
  })

  it('keeps the analyzer and discovered finding codes', () => {
    expect(publicFindingCode('no_h1')).toBe('no_h1')
    expect(publicFindingCode('site:sitemap_missing')).toBe('site:sitemap_missing')
    expect(publicFindingCode('')).toBe('')
  })
})

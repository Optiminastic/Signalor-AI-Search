import { describe, expect, it } from 'vitest'

import { anchor, pageMarkdown } from '@/features/catalyst/components/content-studio/draft-page'
import type { ContentDraft } from '@/lib/api/content-drafts'

function draft(overrides: Partial<ContentDraft>): ContentDraft {
  return {
    author: null,
    published_at: null,
    updated_at: '2026-12-11T10:00:00Z',
    search_volume: null,
    prompts: [],
    ...overrides,
  } as ContentDraft
}

describe('pageMarkdown', () => {
  it('puts only real facts above the body: no author or date until they exist', () => {
    expect(pageMarkdown(draft({}), 'Title', '## TL;DR\n\nShort.')).toBe(
      '# Title\n\n## TL;DR\n\nShort.\n',
    )
  })

  it('adds the byline and dates once set and published', () => {
    const md = pageMarkdown(
      draft({
        author: { name: 'Riya Shah', bio: 'Print lead' },
        published_at: '2026-12-12T09:00:00Z',
      }),
      'Title',
      'Body',
    )
    expect(md).toContain('By Riya Shah · Print lead')
    expect(md).toContain('Published Dec 12, 2026 · Last updated Dec 11, 2026')
  })
})

describe('anchor', () => {
  it('matches the backend Contents links', () => {
    expect(anchor('Why prints fade?')).toBe('why-prints-fade')
    expect(anchor('Costs & Minimums in 2026')).toBe('costs-minimums-in-2026')
  })
})

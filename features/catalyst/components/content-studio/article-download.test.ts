import { describe, expect, it } from 'vitest'

import { articlePage } from './article-download'

describe('articlePage', () => {
  it('builds a full page with an escaped title and description', () => {
    const page = articlePage('Tips & <tricks>', 'A "quick" guide', '## Start\n\nHello')
    expect(page.startsWith('<!doctype html>')).toBe(true)
    expect(page).toContain('<title>Tips &#38; &#60;tricks&#62;</title>')
    expect(page).toContain('content="A &#34;quick&#34; guide"')
    expect(page).toContain('<h2')
  })
})

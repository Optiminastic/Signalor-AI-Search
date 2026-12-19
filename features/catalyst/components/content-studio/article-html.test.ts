import { describe, expect, it } from 'vitest'

import { articleHtml } from './article-html'

describe('articleHtml', () => {
  it('renders headings, lists and tables', () => {
    const html = articleHtml('## Title\n\n- one\n- two\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n')
    expect(html).toContain('<h2')
    expect(html).toContain('<li>one</li>')
    expect(html).toContain('<table>')
  })

  it('shows raw HTML as text instead of running it', () => {
    const html = articleHtml('Hello <script>alert(1)</script> <img src=x onerror=alert(1)>')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('<img')
    expect(html).toContain('&#60;script&#62;')
  })

  it('links only http(s) addresses, in a new tab', () => {
    const html = articleHtml('[safe](https://example.com/a) and [bad](javascript:alert(1))')
    expect(html).toContain('href="https://example.com/a"')
    expect(html).toContain('rel="noopener noreferrer nofollow"')
    expect(html).not.toContain('javascript:')
    expect(html).toContain('bad')
  })

  it('leaves images out, keeping their alt text', () => {
    const html = articleHtml('![a chart](https://example.com/x.png)')
    expect(html).not.toContain('<img')
    expect(html).toContain('a chart')
  })
})

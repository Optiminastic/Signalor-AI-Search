import { describe, expect, it } from 'vitest'

import { siteErrors, TOP_ERRORS } from '@/features/catalyst/overview-errors'
import { siteoneReportSchema } from '@/lib/api/siteone'

const report = siteoneReportSchema.parse({
  findings: [
    { status: 'NOTICE', text: 'Missing alt text on 3 images' },
    { status: 'OK', text: 'HTTPS everywhere' },
    { status: 'CRITICAL', text: '14 pages return 404' },
    { status: 'warning', text: '23 pages miss a meta description' },
    { status: 'INFO', text: 'Crawled with 4 workers' },
    { status: 'CRITICAL', text: '' },
    { status: 'WARNING', text: 'Slow server response' },
    { status: 'NOTICE', text: 'Long title on /about' },
  ],
  counts: { broken_links: 14, redirects: 37, security_findings: 1, pages_crawled: 412 },
})

describe('siteErrors', () => {
  it('counts errors by severity, ignoring OK, INFO and empty findings', () => {
    const e = siteErrors(report)
    expect([e?.critical, e?.warning, e?.notice]).toEqual([1, 2, 2])
  })

  it('lists the worst first, capped', () => {
    const top = siteErrors(report)?.top ?? []
    expect(top).toHaveLength(TOP_ERRORS)
    expect(top.map(t => t.severity)).toEqual(['critical', 'warning', 'warning', 'notice'])
  })

  it('carries the crawl counts, and is null when the crawl did not run', () => {
    expect(siteErrors(report)).toMatchObject({
      brokenLinks: 14,
      redirects: 37,
      security: 1,
      pagesCrawled: 412,
    })
    expect(siteErrors(null)).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'

import {
  filterPages,
  indexabilityFacets,
  issueFacets,
  severityCounts,
  statusFacets,
} from '@/features/catalyst/site-audit-pages'
import { codoseoCrawlSchema } from '@/lib/api/siteAuditCodoseo'

const CRAWL = codoseoCrawlSchema.parse({
  report: { health_score: 87, checks_passed: 29, checks_total: 44 },
  checks: {
    http4xx: { title: 'Page returns a 4xx error', severity: 'critical', category: 'Response' },
    h1_missing: { title: 'Page has no H1', severity: 'warning', category: 'OnPage' },
    title_too_long: { title: 'Title too long', severity: 'notice', category: 'OnPage' },
  },
  pages: [
    {
      url: 'https://x.com/',
      status: 200,
      indexability: 'indexable',
      title: 'Home',
      issues: ['title_too_long'],
    },
    {
      url: 'https://x.com/a',
      status: 404,
      indexability: 'non-indexable',
      title: 'Gone',
      issues: ['http4xx', 'h1_missing'],
    },
    {
      url: 'https://x.com/b',
      status: 301,
      indexability: 'non-indexable',
      title: 'Moved',
      issues: ['h1_missing'],
    },
  ],
})

describe('site-audit-pages', () => {
  it('counts pages per response-code class', () => {
    expect(statusFacets(CRAWL.pages).map(f => [f.value, f.count])).toEqual([
      ['2xx', 1],
      ['3xx', 1],
      ['4xx', 1],
      ['5xx', 0],
      ['none', 0],
    ])
  })

  it('counts indexability, most common first', () => {
    expect(indexabilityFacets(CRAWL.pages).map(f => [f.value, f.count])).toEqual([
      ['non-indexable', 2],
      ['indexable', 1],
    ])
  })

  it('lists issues worst severity first with their titles', () => {
    expect(issueFacets(CRAWL).map(f => [f.value, f.label, f.count])).toEqual([
      ['http4xx', 'Page returns a 4xx error', 1],
      ['h1_missing', 'Page has no H1', 2],
      ['title_too_long', 'Title too long', 1],
    ])
    expect(severityCounts(CRAWL)).toEqual({ critical: 1, warning: 1, notice: 1 })
  })

  it('filters by facet and by URL or title search', () => {
    expect(
      filterPages(CRAWL.pages, { group: 'issue', value: 'h1_missing' }, '').map(p => p.url),
    ).toEqual(['https://x.com/a', 'https://x.com/b'])
    expect(filterPages(CRAWL.pages, { group: 'all', value: '' }, 'moved').map(p => p.url)).toEqual([
      'https://x.com/b',
    ])
    expect(filterPages(CRAWL.pages, { group: 'status', value: '4xx' }, '').map(p => p.url)).toEqual(
      ['https://x.com/a'],
    )
  })

  it('treats an unknown severity from the API as a notice', () => {
    const crawl = codoseoCrawlSchema.parse({
      ...CRAWL,
      checks: { x: { title: 'X', severity: 'info' } },
    })
    expect(crawl.checks.x?.severity).toBe('notice')
  })
})

import { describe, expect, it } from 'vitest'

import type { CitedUrl } from '@/lib/api/cited-urls'

import {
  badgeStatus,
  filterRows,
  kindCounts,
  pageAction,
  pagePath,
  statusCounts,
} from './cited-urls'

function row(over: Partial<CitedUrl>): CitedUrl {
  return {
    url: 'https://x.com/a',
    domain: 'x.com',
    title: '',
    kind: 'third_party',
    citations: 1,
    previous: 0,
    answers: 1,
    status: 'new',
    engines: ['chatgpt'],
    prompts: ['best 3d store'],
    ...over,
  }
}

const ROWS: CitedUrl[] = [
  row({ url: 'https://brand.in/', kind: 'owned', status: 'increased' }),
  row({ url: 'https://rival.in/a', kind: 'competitor', status: 'lost', citations: 0 }),
  row({ url: 'https://blog.com/a', status: 'new' }),
  row({ url: 'https://blog.com/b', status: 'steady' }),
]

describe('filterRows', () => {
  it('keeps everything for all / all', () => {
    expect(filterRows(ROWS, 'all', 'all')).toHaveLength(4)
  })

  it('filters by kind and status together', () => {
    expect(filterRows(ROWS, 'third_party', 'new').map(r => r.url)).toEqual(['https://blog.com/a'])
    expect(filterRows(ROWS, 'owned', 'lost')).toEqual([])
  })
})

describe('counts', () => {
  it('counts each kind', () => {
    expect(kindCounts(ROWS)).toEqual({ all: 4, owned: 1, competitor: 1, third_party: 2 })
  })

  it('counts each status; steady only shows under all', () => {
    expect(statusCounts(ROWS)).toEqual({ all: 4, new: 1, increased: 1, decreased: 0, lost: 1 })
  })
})

describe('badgeStatus', () => {
  it('maps steady to the Overview stable badge and keeps the rest', () => {
    expect(badgeStatus('steady')).toBe('stable')
    expect(badgeStatus('lost')).toBe('lost')
  })
})

describe('pageAction', () => {
  it('sends each kind of page to its next step', () => {
    expect(pageAction(row({ kind: 'owned' }))).toEqual({
      label: 'Improve page',
      page: 'optimisation',
      query: '',
    })
    expect(pageAction(row({ kind: 'competitor' })).query).toBe('?tab=competitors')
    expect(pageAction(row({ kind: 'third_party' })).page).toBe('backlinks')
  })
})

describe('pagePath', () => {
  it('shows the path and query, or the raw text when it is not a URL', () => {
    expect(pagePath('https://x.com/blog/a?id=2')).toBe('/blog/a?id=2')
    expect(pagePath('https://x.com')).toBe('/')
    expect(pagePath('not a url')).toBe('not a url')
  })
})

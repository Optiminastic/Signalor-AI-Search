import { describe, expect, it } from 'vitest'

import type { CitedUrl } from '@/lib/api/cited-urls'

import {
  badgeStatus,
  filterRows,
  focusRows,
  kindCounts,
  pageAction,
  pagePath,
  searchRows,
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
  row({ url: 'https://brand.in/', domain: 'brand.in', kind: 'owned', status: 'increased' }),
  row({
    url: 'https://rival.in/a',
    domain: 'rival.in',
    kind: 'competitor',
    status: 'lost',
    citations: 0,
  }),
  row({ url: 'https://blog.com/a', domain: 'blog.com', status: 'new' }),
  row({ url: 'https://blog.com/b', domain: 'blog.com', status: 'steady' }),
]

describe('searchRows', () => {
  const found = (query: string): string[] => searchRows(ROWS, query).map(r => r.url)

  it('finds pages by domain, whatever the case', () => {
    expect(found('Blog.com')).toEqual(['https://blog.com/a', 'https://blog.com/b'])
  })

  it('finds a page by its title or address', () => {
    const titled = [
      ...ROWS,
      row({ url: 'https://news.com/x', domain: 'news.com', title: 'Top 10 Printers' }),
    ]
    expect(searchRows(titled, 'printers').map(r => r.url)).toEqual(['https://news.com/x'])
    expect(found('blog.com/b')).toEqual(['https://blog.com/b'])
  })

  it('takes a pasted link', () => {
    expect(found(' https://www.brand.in/ ')).toEqual(['https://brand.in/'])
  })

  it('keeps everything when empty', () => {
    expect(found('  ')).toHaveLength(4)
  })
})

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
      page: 'content',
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

describe('focusRows', () => {
  it('keeps the order given and skips pages that are not listed', () => {
    const urls = [row({ url: 'https://a.com' }), row({ url: 'https://b.com' })]
    const focus = {
      prompts: ['buy x'],
      urls: ['https://b.com', 'https://gone.com', 'https://a.com'],
    }
    expect(focusRows({ focus, urls }).map(r => r.url)).toEqual(['https://b.com', 'https://a.com'])
  })
})

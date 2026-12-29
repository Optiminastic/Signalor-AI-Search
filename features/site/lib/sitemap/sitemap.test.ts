import { describe, expect, it } from 'vitest'

import { MAX_PAGES, SitemapCrawl } from './crawl'
import { pageFacts, statedDate } from './page-facts'
import { renderSitemapText, renderSitemapXml } from './render'
import { generalRules, normalizeUrl, robotsAllow } from './site-rules'
import type { PageFacts, SiteStart } from './types'

const ORIGIN = 'https://acme.com'
const at = (path: string): string => `${ORIGIN}${path}`

const site = (over: Partial<SiteStart> = {}): SiteStart => ({
  origin: ORIGIN,
  domain: 'acme.com',
  rules: [],
  listed: null,
  listedComplete: true,
  ...over,
})

const facts = (path: string, over: Partial<PageFacts> = {}): PageFacts => ({
  url: at(path),
  finalUrl: at(path),
  status: 200,
  isHtml: true,
  noindex: false,
  canonical: null,
  lastmod: null,
  links: [],
  ...over,
})

/** Crawls a made-up site; addresses it doesn't know answer 404. */
function crawlAll(start: SiteStart, pages: PageFacts[]): ReturnType<SitemapCrawl['result']> {
  const known = new Map(pages.map(p => [p.url, p]))
  const crawl = new SitemapCrawl(start)
  for (let batch = crawl.next(4); batch.length; batch = crawl.next(4))
    batch.forEach(url =>
      crawl.record(known.get(url) ?? { ...facts('/'), url, finalUrl: url, status: 404 }),
    )
  return crawl.result(false)
}

const urls = (list: Array<{ url: string }>): string[] => list.map(p => p.url)

describe('normalizeUrl', () => {
  it.each([
    ['/about#team', at('/about')],
    ['http://www.acme.com/about?utm=1', at('/about')],
    ['https://other.com/about', null],
    ['/brochure.pdf', null],
    ['mailto:a@acme.com', null],
  ])('%s', (raw, expected) => {
    expect(normalizeUrl(raw, ORIGIN)).toBe(expected)
  })
})

describe('robotsAllow', () => {
  const rules = generalRules(
    'User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /private\nAllow: /private/open\nDisallow: /*.php$\nDisallow: /a*b*c$\nDisallow:',
  )
  it.each([
    ['/', true],
    ['/private/x', false],
    ['/private/open/page', true],
    ['/index.php', false],
    ['/index.php/more', true],
    ['/axbxc', false],
    ['/abcd', true],
  ])('%s → %s', (path, allowed) => {
    expect(robotsAllow(rules, at(path))).toBe(allowed)
  })
})

describe('pageFacts', () => {
  const read = (text: string, over = {}): PageFacts =>
    pageFacts({ url: at('/a/b'), finalUrl: at('/a/b'), status: 200, text, ...over })

  it('reads links with any quoting, resolves them and ignores comments', () => {
    const { links } = read(
      `<!-- <a href="/hidden">x</a> --><a class=x href=/one>1</a><a href='two#top'>2</a><a href="/s?a=1&amp;b=2">3</a><a href="tel:1">4</a>`,
    )
    expect(links).toEqual([at('/one'), at('/a/two'), at('/s?a=1&b=2')])
  })

  it('reads noindex from the page, for Google, or from the header', () => {
    expect(read('<meta name="robots" content="noindex, follow">').noindex).toBe(true)
    expect(read('<meta content="none" name="googlebot">').noindex).toBe(true)
    expect(read('', { robotsTag: 'noindex' }).noindex).toBe(true)
    expect(read('<meta name="robots" content="index,follow">').noindex).toBe(false)
  })

  it('takes a robot check as a refusal, not as a busy site', () => {
    expect(read('', { status: 429, challenged: true }).status).toBe(403)
  })

  it('reads the canonical and the stated date', () => {
    const page = read(
      '<link rel="canonical" href="/main"><script>{"dateModified":"2026-11-02T10:00:00Z"}</script>',
    )
    expect(page).toMatchObject({ canonical: at('/main'), lastmod: '2026-11-02' })
  })

  it('never invents a date', () => {
    const today = new Date('2026-12-29T00:00:00Z')
    expect(statedDate('2027-01-01', today)).toBeNull()
    expect(statedDate('2026-02-31', today)).toBeNull()
    expect(statedDate('last week', today)).toBeNull()
    expect(read('<p>hi</p>').lastmod).toBeNull()
  })
})

describe('SitemapCrawl', () => {
  it('follows links and sorts every page with its reason', () => {
    const result = crawlAll(site({ rules: [{ allow: false, path: '/secret' }] }), [
      facts('/', {
        links: ['/about/', '/gone', '/old', '/hidden', '/copy', '/secret/x', '/cart'].map(at),
      }),
      facts('/about/', { canonical: at('/about/'), lastmod: '2026-11-02' }),
      facts('/old', { finalUrl: at('/new') }),
      facts('/new'),
      facts('/hidden', { noindex: true, links: [at('/deep')] }),
      facts('/deep'),
      facts('/copy', { canonical: at('/original') }),
      facts('/original'),
    ])
    expect(urls(result.pages).sort()).toEqual(
      ['/', '/about/', '/deep', '/new', '/original'].map(at).sort(),
    )
    expect(Object.fromEntries(result.skipped.map(s => [s.url, s.reason]))).toEqual({
      [at('/gone')]: 'broken',
      [at('/old')]: 'redirect',
      [at('/hidden')]: 'noindex',
      [at('/copy')]: 'duplicate',
      [at('/secret/x')]: 'robots',
      [at('/cart')]: 'private',
    })
  })

  it('treats a trailing slash redirect as the same page', () => {
    const result = crawlAll(site(), [
      facts('/', { links: [at('/about')] }),
      facts('/about', { finalUrl: at('/about/') }),
    ])
    expect(urls(result.pages)).toEqual([at('/'), at('/about/')])
    expect(result.skipped).toEqual([])
  })

  it('finds pages only the current sitemap lists, and pages it misses', () => {
    const result = crawlAll(site({ listed: [at('/'), at('/orphan'), at('/item?id=2')] }), [
      facts('/', { links: [at('/about')] }),
      facts('/about'),
      facts('/orphan'),
      facts('/item?id=2'),
    ])
    expect(urls(result.pages)).toContain(at('/orphan'))
    expect(urls(result.pages)).toContain(at('/item?id=2'))
    expect(result.missing).toEqual([at('/about')])
  })

  it('does not compare with a sitemap it could not read in full', () => {
    const start = site({ listed: [at('/')], listedComplete: false })
    expect(crawlAll(start, [facts('/')]).missing).toBeNull()
  })

  it('stops at the page limit and says so', () => {
    const many = Array.from({ length: MAX_PAGES + 50 }, (_, i) => `/p${i}`)
    const result = crawlAll(site(), [
      facts('/', { links: many.map(at) }),
      ...many.map(path => facts(path)),
    ])
    expect(result.pages).toHaveLength(MAX_PAGES)
    expect(result.limited).toBe(true)
  })

  it('gives pages near the homepage their place before deep ones', () => {
    const threads = Array.from({ length: MAX_PAGES }, (_, i) => `/forum/topic/${i}`)
    const result = crawlAll(site(), [
      facts('/', { links: [...threads, '/help'].map(at) }),
      ...threads.map(path => facts(path)),
      facts('/help', { links: [at('/refund-policy')] }),
      facts('/refund-policy'),
    ])
    expect(urls(result.pages)).toEqual(expect.arrayContaining(['/help', '/refund-policy'].map(at)))
    expect(result.limited).toBe(true)
  })

  it('asks again when the site is busy, and gives up after three tries', () => {
    const crawl = new SitemapCrawl(site())
    const busy = facts('/', { status: 429 })
    expect(crawl.next(4)).toEqual([at('/')])
    expect(crawl.record(busy)).toBe(false)
    expect(crawl.progress()).toMatchObject({ checked: 0, waiting: 1, slowed: true })
    crawl.next(4)
    crawl.record(busy)
    crawl.next(4)
    crawl.record(busy)
    expect(crawl.next(4)).toEqual([])
    expect(crawl.result(false).skipped).toEqual([{ url: at('/'), reason: 'unreachable' }])
  })

  it('says when a site shows no links, and when a page refuses us', () => {
    expect(crawlAll(site(), [facts('/')]).noLinks).toBe(true)
    const refused = crawlAll(site(), [facts('/', { status: 403 })])
    expect(refused.skipped).toEqual([{ url: at('/'), reason: 'unreachable' }])
  })
})

describe('the files', () => {
  const pages = [
    { url: at('/a?x=1&y=2'), lastmod: '2026-11-02' },
    { url: at('/b'), lastmod: null },
  ]
  it('writes XML with escaped addresses and only stated dates', () => {
    const xml = renderSitemapXml(pages)
    expect(xml).toContain('<loc>https://acme.com/a?x=1&amp;y=2</loc>\n    <lastmod>2026-11-02')
    expect(xml.match(/<url>/g)).toHaveLength(2)
    expect(xml.match(/<lastmod>/g)).toHaveLength(1)
  })
  it('writes one address per line as text', () => {
    expect(renderSitemapText(pages)).toBe('https://acme.com/a?x=1&y=2\nhttps://acme.com/b\n')
  })
})

import { describe, expect, it } from 'vitest'

import {
  linksFromHtml,
  metaContent,
  parseSitemap,
  pickPages,
  renderLlmsTxt,
  sectionFor,
  shortNote,
  shortTitle,
  siteName,
  sitePages,
  sitemapsFromRobots,
  tidyLinks,
  titleFromPath,
} from './llms-txt-builder'

describe('sectionFor', () => {
  it.each([
    ['/pricing', 'Key pages'],
    ['/about-us', 'Key pages'],
    ['/products/running-shoe', 'Products and services'],
    ['/docs/getting-started', 'Docs and help'],
    ['/blog/how-we-work', 'Blog'],
    ['/privacy-policy', 'Policies'],
    ['/legal/terms', 'Policies'],
    ['/policy', 'Policies'],
    ['/pages/returns-exchanges', 'Policies'],
    ['/pages/about', 'Key pages'],
    ['/products/wool-runner', 'Products and services'],
  ])('%s → %s', (path, section) => expect(sectionFor(path)).toBe(section))

  it.each([
    '/',
    '/login',
    '/cart',
    '/checkout/step-1',
    '/thank-you',
    '/blog/tag/news',
    '/wp-admin',
    '/a/b/c/d',
    '/brochure.pdf',
  ])('leaves out %s', path => expect(sectionFor(path)).toBeNull())
})

describe('sitePages', () => {
  it('keeps one copy of each page on the same site, without queries or trailing slashes', () => {
    const origin = new URL('https://acme.com')
    const pages = sitePages(
      [
        'https://www.acme.com/pricing/',
        '/pricing',
        'https://acme.com/pricing?ref=x',
        'https://other.com/a',
        'mailto:hi@acme.com',
      ],
      origin,
    )
    expect(pages).toEqual(['https://acme.com/pricing'])
  })
})

describe('pickPages', () => {
  it('groups pages and caps each section', () => {
    const blog = Array.from({ length: 20 }, (_, i) => `https://acme.com/blog/post-${i}`)
    const picked = pickPages(['https://acme.com/pricing', 'https://acme.com/login', ...blog])
    expect(picked.get('Key pages')).toEqual(['https://acme.com/pricing'])
    expect(picked.get('Blog')).toHaveLength(6)
    expect([...picked.keys()]).not.toContain(null)
  })
})

describe('parsing helpers', () => {
  it('reads sitemaps, sitemap indexes and robots.txt Sitemap lines', () => {
    expect(
      parseSitemap('<urlset><url><loc>https://a.com/x?a=1&amp;b=2</loc></url></urlset>'),
    ).toEqual({
      pages: ['https://a.com/x?a=1&b=2'],
      sitemaps: [],
    })
    expect(
      parseSitemap(
        '<sitemapindex><sitemap><loc>https://a.com/s1.xml</loc></sitemap></sitemapindex>',
      ).sitemaps,
    ).toEqual(['https://a.com/s1.xml'])
    expect(sitemapsFromRobots('User-agent: *\nSitemap: https://a.com/sitemap.xml')).toEqual([
      'https://a.com/sitemap.xml',
    ])
  })

  it('reads links, meta tags and the site name', () => {
    const html =
      '<title>Pricing | Acme</title><meta content="Shoes for runners." name="description"><meta property="og:site_name" content="Acme"><a href="/about">About</a><a href="#top">x</a>'
    expect(linksFromHtml(html)).toEqual(['/about'])
    expect(metaContent(html, 'description')).toBe('Shoes for runners.')
    expect(siteName(html, 'acme.com')).toBe('Acme')
    expect(siteName('<title>Welcome</title>', 'www.shoe-co.com')).toBe('Welcome')
    expect(siteName('', 'www.shoeco.com')).toBe('Shoeco')
  })

  it('shortens titles and notes', () => {
    expect(shortTitle('Pricing | Acme', 'Acme')).toBe('Pricing')
    expect(shortTitle('Acme – Running shoes', 'Acme')).toBe('Running shoes')
    expect(titleFromPath('https://a.com/case-studies')).toBe('Case studies')
    expect(shortNote('We make trail running shoes. We also make socks.')).toBe(
      'We make trail running shoes.',
    )
    expect(shortNote('x'.repeat(300))!.length).toBeLessThanOrEqual(160)
  })
})

describe('renderLlmsTxt', () => {
  it('writes the llmstxt.org format and skips empty sections', () => {
    const txt = renderLlmsTxt({
      name: 'Acme',
      summary: 'Running shoes for trail and road.',
      sections: [
        {
          name: 'Key pages',
          links: [
            { url: 'https://acme.com/pricing', title: 'Pricing [2026]', note: 'Plans and prices.' },
          ],
        },
        { name: 'Blog', links: [] },
        {
          name: 'Optional',
          links: [{ url: 'https://acme.com/careers', title: 'Careers', note: null }],
        },
      ],
    })
    expect(txt).toBe(
      '# Acme\n\n> Running shoes for trail and road.\n\n## Key pages\n\n- [Pricing \\[2026\\]](https://acme.com/pricing): Plans and prices.\n\n## Optional\n\n- [Careers](https://acme.com/careers)\n',
    )
  })
})

describe('promo terms are not policies', () => {
  it('files offer-terms pages as optional, not under Policies', () => {
    expect(sectionFor('/pages/bfcm-early-access-offer-terms')).toBe('Optional')
    expect(sectionFor('/promo/summer-sale-terms')).toBe('Optional')
  })
})

describe('tidyLinks', () => {
  it('keeps one link per title and drops notes shared by several pages', () => {
    const generic = 'The most comfortable shoes in the world.'
    const tidy = tidyLinks([
      {
        name: 'Products and services',
        links: [
          { url: 'https://a.com/products/runner-black', title: 'Runner', note: 'A light shoe.' },
          { url: 'https://a.com/products/runner-white', title: 'Runner', note: 'A light shoe.' },
          { url: 'https://a.com/products/flat', title: 'Flat', note: generic },
        ],
      },
      {
        name: 'Key pages',
        links: [{ url: 'https://a.com/careers', title: 'Careers', note: generic }],
      },
      { name: 'Blog', links: [] },
    ])
    expect(tidy).toEqual([
      {
        name: 'Products and services',
        links: [
          { url: 'https://a.com/products/runner-black', title: 'Runner', note: 'A light shoe.' },
          { url: 'https://a.com/products/flat', title: 'Flat', note: null },
        ],
      },
      {
        name: 'Key pages',
        links: [{ url: 'https://a.com/careers', title: 'Careers', note: null }],
      },
    ])
  })

  it('does not treat long why- slugs as key pages', () => {
    expect(sectionFor('/why-signalor')).toBe('Key pages')
    expect(sectionFor('/pages/why-spring-is-the-best-time-to-walk')).toBe('Optional')
  })
})

describe('country and language homepages', () => {
  it.each(['/in', '/en-gb', '/fr/', '/en_US'])('leaves out %s', path =>
    expect(sectionFor(path)).toBeNull(),
  )
  it('still keeps short real pages', () => {
    expect(sectionFor('/faq')).toBe('Key pages')
    expect(sectionFor('/api')).toBe('Docs and help')
  })
})

describe('notes that repeat the title', () => {
  it('are dropped', () => {
    const [section] = tidyLinks([
      { name: 'Key pages', links: [{ url: 'https://a.com/ssa', title: 'Terms', note: 'Terms' }] },
    ])
    expect(section?.links[0]?.note).toBeNull()
  })
})

import type { SitemapPage } from './types'

const escapeXml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

/** The sitemap.xml file itself (sitemaps.org 0.9). */
export function renderSitemapXml(pages: SitemapPage[]): string {
  const urls = pages.map(({ url, lastmod }) => {
    const date = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
    return `  <url>\n    <loc>${escapeXml(url)}</loc>${date}\n  </url>`
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}

/** The plain text form Google and Bing also accept: one address per line. */
export function renderSitemapText(pages: SitemapPage[]): string {
  return `${pages.map(p => p.url).join('\n')}\n`
}

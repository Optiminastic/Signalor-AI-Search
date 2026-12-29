/**
 * Builds an llms.txt (llmstxt.org) from a site's own pages, with no AI involved:
 * pick the useful pages from the sitemap or homepage links, group them into
 * sections, and use each page's own title and meta description as its note.
 */

export type SectionName =
  | 'Key pages'
  | 'Products and services'
  | 'Docs and help'
  | 'Blog'
  | 'Policies'
  | 'Optional'

export interface LlmsLink {
  url: string
  title: string
  note: string | null
}

export interface LlmsSite {
  name: string
  summary: string | null
  sections: Array<{ name: SectionName; links: LlmsLink[] }>
}

const SKIP =
  /(\/|^)(log-?in|sign-?in|sign-?up|register|account|my-account|cart|basket|checkout|thank-?you|thanks|wp-admin|wp-login|wp-json|search|feed|tag|tags|category|categories|author|page\/\d+|amp)(\/|$)|\.(xml|pdf|jpe?g|png|gif|webp|svg|zip|css|js|json|md|txt)$/i

const LOCALE = /^\/[a-z]{2}(?:[-_][a-z]{2})?\/?$/i
const POLICY =
  /^(privacy|polic|terms|cookie|refund|return|shipping|legal|security|gdpr|accessibility|disclaimer|imprint|impressum)/i
const DOCS =
  /^\/(docs?|documentation|help|support|guides?|faqs?|api|developers?|kb|knowledge-?base|tutorials?)(\/|$)/i
const BLOG =
  /^\/(blog|articles?|news|insights|resources|learn|case-studies|customers|stories|press|updates)(\/|$)/i
const PRODUCT =
  /^\/(products?|shop|store|collections?|services?|solutions?|features?|platform|integrations?|use-cases?|industries)(\/|$)/i
const KEY =
  /^\/(about(-us)?|company|team|pricing|plans|contact(-us)?|features|how-it-works|why-[a-z]+(?:-[a-z]+)?|services|products|solutions|careers|faq)\/?$/i

const CAPS: Record<SectionName, number> = {
  'Key pages': 10,
  'Products and services': 10,
  'Docs and help': 8,
  Blog: 6,
  Policies: 6,
  Optional: 6,
}

export const SECTION_ORDER: SectionName[] = [
  'Key pages',
  'Products and services',
  'Docs and help',
  'Blog',
  'Policies',
  'Optional',
]

const depth = (path: string): number => path.split('/').filter(Boolean).length

/** Which section a page belongs in, or null to leave it out. */
export function sectionFor(rawPath: string): SectionName | null {
  if (rawPath === '/' || SKIP.test(rawPath)) return null
  // Language or country homepages (/in, /en-gb, /fr/) repeat the homepage.
  if (LOCALE.test(rawPath)) return null
  // Shopify and some CMSs keep plain pages under /pages/: classify what follows it.
  const path = rawPath.replace(/^\/pages(?=\/[^/]+\/?$)/i, '')
  const last = path.split('/').filter(Boolean).pop() ?? ''
  if (POLICY.test(last) && depth(path) <= 2) return 'Policies'
  if (KEY.test(path)) return 'Key pages'
  if (DOCS.test(path)) return 'Docs and help'
  if (BLOG.test(path)) return 'Blog'
  if (PRODUCT.test(path)) return 'Products and services'
  // An unrecognised Shopify /pages/ page (often promo terms) is not a key page.
  if (depth(path) === 1) return path === rawPath ? 'Key pages' : 'Optional'
  return depth(path) <= 2 ? 'Optional' : null
}

/** Same-site, de-duplicated page addresses (no query strings or fragments). */
export function sitePages(urls: string[], origin: URL): string[] {
  const host = origin.hostname.replace(/^www\./, '')
  const seen = new Set<string>()
  const pages: string[] = []
  for (const raw of urls) {
    let u: URL
    try {
      u = new URL(raw, origin)
    } catch {
      continue
    }
    if (u.hostname.replace(/^www\./, '') !== host || !/^https?:$/.test(u.protocol)) continue
    const path = u.pathname.replace(/\/+$/, '') || '/'
    const key = path.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    pages.push(`${origin.protocol}//${origin.host}${path}`)
  }
  return pages
}

/** Pick the pages to list, grouped by section, shallow pages first, within each section's cap. */
export function pickPages(pages: string[]): Map<SectionName, string[]> {
  const sorted = [...pages].sort((a, b) => depth(new URL(a).pathname) - depth(new URL(b).pathname))
  const picked = new Map<SectionName, string[]>()
  for (const url of sorted) {
    const section = sectionFor(new URL(url).pathname)
    if (!section) continue
    const list = picked.get(section) ?? []
    if (list.length < CAPS[section]) picked.set(section, [...list, url])
  }
  return picked
}

/** `<loc>` entries of a sitemap, split into pages and child sitemaps. */
export function parseSitemap(xml: string): { pages: string[]; sitemaps: string[] } {
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map(m => decodeXml(m[1]!))
  const isIndex = /<sitemapindex/i.test(xml)
  return isIndex ? { pages: [], sitemaps: locs } : { pages: locs, sitemaps: [] }
}

/** `Sitemap:` lines in a robots.txt. */
export function sitemapsFromRobots(robots: string): string[] {
  return [...robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map(m => m[1]!)
}

/** Links in a page's HTML. */
export function linksFromHtml(html: string): string[] {
  return [...html.matchAll(/<a\s[^>]*href=["']([^"'#]+)["']/gi)].map(m => decodeXml(m[1]!))
}

export function decodeXml(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
}

function clean(s: string | null | undefined): string | null {
  const v = decodeXml((s ?? '').replace(/\s+/g, ' ').trim())
  return v || null
}

export function metaContent(html: string, name: string): string | null {
  const tag = [...html.matchAll(/<meta\s[^>]*>/gi)]
    .map(m => m[0])
    .find(t => new RegExp(`(?:name|property)=["']${name}["']`, 'i').test(t))
  return clean(tag ? /content=["']([^"']*)["']/i.exec(tag)?.[1] : null)
}

export function pageTitle(html: string): string | null {
  return clean(/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1])
}

/** "Pricing – Acme | Shoes" → "Pricing": drop the brand part of a page title. */
export function shortTitle(title: string | null, siteName: string): string | null {
  if (!title) return null
  const parts = title.split(/\s+[|–—·•:-]\s+/).filter(Boolean)
  const kept = parts.filter(p => p.toLowerCase() !== siteName.toLowerCase())
  return (kept[0] ?? parts[0] ?? title).trim()
}

/** A readable title from the address when the page has none: /case-studies → Case studies. */
export function titleFromPath(url: string): string {
  const last = new URL(url).pathname.split('/').filter(Boolean).pop() ?? 'Home'
  const words = decodeURIComponent(last)
    .replace(/[-_]+/g, ' ')
    .replace(/\.\w+$/, '')
    .trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** A short note: the first sentence or ~160 characters, whichever is shorter. */
export function shortNote(text: string | null): string | null {
  if (!text) return null
  const sentence = /^(.{20,160}?[.!?])(\s|$)/.exec(text)?.[1]
  if (sentence) return sentence
  if (text.length <= 160) return text
  return `${text.slice(0, 157).replace(/\s+\S*$/, '')}…`
}

export function siteName(html: string, host: string): string {
  const og = metaContent(html, 'og:site_name')
  if (og) return og
  const title = pageTitle(html)
  const first = title?.split(/\s+[|–—·•:-]\s+/)[0]?.trim()
  if (first && first.length <= 40) return first
  const bare = host.replace(/^www\./, '').split('.')[0] ?? host
  return bare.charAt(0).toUpperCase() + bare.slice(1)
}

/**
 * Tidy the listed links: keep one link per title (product colour variants share one), and
 * drop notes that several pages share, since a site-wide default description says nothing.
 */
export function tidyLinks(sections: LlmsSite['sections']): LlmsSite['sections'] {
  const seen = new Set<string>()
  const unique = sections.map(section => ({
    ...section,
    links: section.links.filter(link => {
      const key = link.title.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    }),
  }))
  const notes = new Map<string, number>()
  unique
    .flatMap(s => s.links)
    .forEach(l => {
      if (l.note) notes.set(l.note, (notes.get(l.note) ?? 0) + 1)
    })
  const shared = (note: string | null): boolean => note !== null && (notes.get(note) ?? 0) > 1
  const useless = (link: LlmsLink): boolean =>
    shared(link.note) || link.note?.toLowerCase() === link.title.toLowerCase()
  return unique
    .map(section => ({
      ...section,
      links: section.links.map(link => (useless(link) ? { ...link, note: null } : link)),
    }))
    .filter(section => section.links.length > 0)
}

const escapeMd = (s: string): string => s.replace(/([[\]])/g, '\\$1')

/** The llms.txt file itself. */
export function renderLlmsTxt(site: LlmsSite): string {
  const out = [`# ${site.name}`, '']
  if (site.summary) out.push(`> ${site.summary}`, '')
  for (const section of site.sections) {
    if (!section.links.length) continue
    out.push(`## ${section.name}`, '')
    for (const link of section.links) {
      const note = link.note ? `: ${link.note}` : ''
      out.push(`- [${escapeMd(link.title)}](${link.url})${note}`)
    }
    out.push('')
  }
  return `${out.join('\n').trimEnd()}\n`
}

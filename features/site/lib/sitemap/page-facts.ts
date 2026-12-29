import { decodeXml } from '@/features/site/lib/llms-txt-builder'

import type { PageFacts } from './types'

/** Reads the few things a sitemap needs from a page's HTML. */

const MAX_LINKS = 400

function withoutComments(html: string): string {
  let out = ''
  let at = 0
  for (;;) {
    const start = html.indexOf('<!--', at)
    if (start === -1) return out + html.slice(at)
    out += html.slice(at, start)
    const end = html.indexOf('-->', start + 4)
    if (end === -1) return out
    at = end + 3
  }
}

const tags = (html: string, name: string): string[] =>
  [...html.matchAll(new RegExp(`<${name}\\s[^>]{0,3000}>`, 'gi'))].map(m => m[0])

/** An attribute's value, quoted or not (minified pages drop the quotes). */
function attr(tag: string, name: string): string | null {
  const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i').exec(tag)
  const value = m?.[1] ?? m?.[2] ?? m?.[3]
  return value === undefined ? null : decodeXml(value).trim()
}

function metaValue(metas: string[], names: string[]): string | null {
  const tag = metas.find(t =>
    names.includes((attr(t, 'name') ?? attr(t, 'property') ?? '').toLowerCase()),
  )
  return tag ? attr(tag, 'content') : null
}

const blocksIndexing = (value: string | null | undefined): boolean =>
  /\b(noindex|none)\b/i.test(value ?? '')

/** `YYYY-MM-DD` when the text starts with a real date that isn't in the future. */
export function statedDate(text: string | null | undefined, today = new Date()): string | null {
  const day = /^\d{4}-\d{2}-\d{2}/.exec(text?.trim() ?? '')?.[0]
  if (!day) return null
  const date = new Date(`${day}T00:00:00Z`)
  const real = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day)
  return real && date <= today ? day : null
}

function absolute(href: string | null, base: string): string | null {
  if (!href) return null
  try {
    return new URL(href, base).toString()
  } catch {
    return null
  }
}

function pageLinks(html: string, base: string): string[] {
  const found = new Set<string>()
  for (const tag of tags(html, 'a')) {
    const link = absolute(attr(tag, 'href'), base)
    if (link?.startsWith('http')) found.add(link.replace(/#.*$/, ''))
    if (found.size >= MAX_LINKS) break
  }
  return [...found]
}

export interface FetchedPage {
  url: string
  finalUrl: string
  status: number
  text: string
  contentType?: string
  robotsTag?: string
  challenged?: boolean
}

export function pageFacts(page: FetchedPage): PageFacts {
  const html = withoutComments(page.text)
  const metas = tags(html, 'meta')
  const canonical = tags(html, 'link').find(t => attr(t, 'rel')?.toLowerCase() === 'canonical')
  const jsonDate = /"dateModified"\s*:\s*"([^"]{0,40})"/.exec(html)?.[1]
  const modified = metaValue(metas, ['article:modified_time', 'og:updated_time'])
  return {
    url: page.url,
    finalUrl: page.finalUrl,
    // A robot check is a refusal, whatever number it came with: asking again won't help.
    status: page.challenged ? 403 : page.status,
    isHtml: !page.contentType || /html/i.test(page.contentType),
    noindex:
      blocksIndexing(page.robotsTag) ||
      blocksIndexing(metaValue(metas, ['robots'])) ||
      blocksIndexing(metaValue(metas, ['googlebot'])),
    canonical: absolute(canonical ? attr(canonical, 'href') : null, page.finalUrl),
    lastmod: statedDate(modified) ?? statedDate(jsonDate),
    links: pageLinks(html, page.finalUrl),
  }
}

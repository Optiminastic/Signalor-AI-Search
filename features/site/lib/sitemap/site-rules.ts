import { parseRobotsGroups } from '@/features/site/lib/robots-ai-bots'

import type { RobotsRule } from './types'

/** Which addresses belong to a site and may go in its sitemap. */

const FILE =
  /\.(xml|gz|pdf|jpe?g|png|gif|webp|avif|svg|ico|zip|rar|css|js|mjs|json|md|txt|csv|rss|atom|mp[34]|mov|webm|woff2?|docx?|xlsx?|pptx?)$/i

const PRIVATE =
  /(^|\/)(log-?in|log-?out|sign-?in|sign-?up|sign-?out|register|account|my-account|cart|basket|checkout|thank-?you|wp-admin|wp-login\.php|wp-json|cdn-cgi|search|feed|forgot-password|reset-password)(\/|$)/i

const bareHost = (host: string): string => host.replace(/^www\./, '')

export function sameSite(a: URL, b: URL): boolean {
  return bareHost(a.hostname) === bareHost(b.hostname)
}

export const isPrivatePath = (path: string): boolean => PRIVATE.test(path)

/** One key per page, so `/about` and `/about/` count once. */
export function pageKey(url: string): string {
  const u = new URL(url)
  return `${u.pathname.replace(/\/+$/, '') || '/'}${u.search}`
}

interface NormalizeOptions {
  /** Links with a `?` mostly repeat a page (filters, tracking); a sitemap's own don't. */
  keepQuery?: boolean
}

/** The address on the site's own origin, or null when it isn't one of its pages. */
export function normalizeUrl(
  raw: string,
  base: string,
  { keepQuery = false }: NormalizeOptions = {},
): string | null {
  let url: URL
  try {
    url = new URL(raw.trim(), base)
  } catch {
    return null
  }
  const origin = new URL(base)
  if (!/^https?:$/.test(url.protocol) || !sameSite(url, origin)) return null
  if (FILE.test(url.pathname)) return null
  return `${origin.origin}${url.pathname}${keepQuery ? url.search : ''}`
}

/** The rules every crawler must follow (`User-agent: *`). */
export function generalRules(robots: string): RobotsRule[] {
  return parseRobotsGroups(robots)
    .filter(g => g.agents.includes('*'))
    .flatMap(g => g.rules)
    .filter(r => r.path)
}

/** robots.txt matching: `*` stands for anything and a final `$` for the end of the address. */
function matches(pattern: string, path: string): boolean {
  const toEnd = pattern.endsWith('$')
  const [first = '', ...rest] = (toEnd ? pattern.slice(0, -1) : pattern).split('*')
  if (!path.startsWith(first)) return false
  let at = first.length
  for (const [i, part] of rest.entries()) {
    if (toEnd && i === rest.length - 1)
      return path.length - part.length >= at && path.endsWith(part)
    const found = path.indexOf(part, at)
    if (found === -1) return false
    at = found + part.length
  }
  return !toEnd || at === path.length
}

/** The longest matching rule decides, and Allow wins a tie (RFC 9309). */
export function robotsAllow(rules: RobotsRule[], url: string): boolean {
  const { pathname, search } = new URL(url)
  let best: RobotsRule | null = null
  for (const rule of rules) {
    if (!matches(rule.path, pathname + search)) continue
    const longer = !best || rule.path.length > best.path.length
    if (longer || (rule.path.length === best?.path.length && rule.allow)) best = rule
  }
  return best?.allow ?? true
}

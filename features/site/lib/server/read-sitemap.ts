import 'server-only'

import { parseSitemap, sitemapsFromRobots } from '@/features/site/lib/llms-txt-builder'
import { fetchPublic } from '@/features/site/lib/server/public-fetch'

const MAX_SITEMAPS = 6
const MAX_SITEMAP_URLS = 3000

// Plain pages first, then products and collections, then posts. Media sitemaps are skipped.
const SITEMAP_RANK = [/page/i, /product|collection|categor|service/i, /post|blog|article|news/i]

function orderSitemaps(urls: string[]): string[] {
  const rank = (u: string): number => {
    const i = SITEMAP_RANK.findIndex(re => re.test(u))
    return i === -1 ? SITEMAP_RANK.length : i
  }
  return urls.filter(u => !/image|video/i.test(u)).sort((a, b) => rank(a) - rank(b))
}

export interface SitemapRead {
  pages: string[]
  /** False when a part could not be read or the limits were reached. */
  complete: boolean
}

/** Page addresses from the site's sitemap(s), following one level of sitemap index. */
export async function readSitemap(root: URL, robots: string): Promise<SitemapRead> {
  const queue = sitemapsFromRobots(robots)
  if (!queue.length) queue.push('/sitemap.xml')
  const pages: string[] = []
  let complete = true
  let read = 0
  for (const next of queue) {
    if (read >= MAX_SITEMAPS || pages.length >= MAX_SITEMAP_URLS) {
      complete = false
      break
    }
    read += 1
    // robots.txt may give a path instead of a full address.
    const address = URL.canParse(next, root) ? new URL(next, root).toString() : null
    const res = address ? await fetchPublic(address, { maxBytes: 3_000_000 }) : null
    const parsed = res?.ok ? parseSitemap(res.text) : { pages: [], sitemaps: [] }
    if (!parsed.pages.length && !parsed.sitemaps.length) complete = false
    pages.push(...parsed.pages)
    queue.push(...orderSitemaps(parsed.sitemaps))
  }
  if (pages.length > MAX_SITEMAP_URLS) complete = false
  return { pages: pages.slice(0, MAX_SITEMAP_URLS), complete }
}

import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'

import { fetchPublic, siteRoot } from '@/features/site/lib/server/public-fetch'
import { readSitemap } from '@/features/site/lib/server/read-sitemap'
import { requestLimit } from '@/features/site/lib/server/request-limit'
import { generalRules } from '@/features/site/lib/sitemap/site-rules'
import type { SiteStart } from '@/features/site/lib/sitemap/types'

export const runtime = 'nodejs'
export const maxDuration = 60

const MAX_RULES = 1000

const requestSchema = z.object({ url: z.string().trim().min(1).max(2000) })
const withinLimit = requestLimit({ max: 15, windowMs: 10 * 60_000 })

const bad = (error: string, status = 400): NextResponse => NextResponse.json({ error }, { status })

/** Opens the site and reads its robots.txt and current sitemap, before the crawl. */
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!withinLimit(req.headers)) return bad('Too many tries. Wait a few minutes.', 429)
  const parsed = requestSchema.safeParse(await req.json().catch(() => null))
  const asked = parsed.success ? siteRoot(parsed.data.url) : null
  if (!asked) return bad('Enter a website like yourbrand.com.')

  const home = await fetchPublic(asked.toString(), { timeoutMs: 10_000 })
  const refused = home.challenged || home.status === 401 || home.status === 403
  if (refused)
    return bad(`${asked.host} doesn't let our reader in, so we can't build its sitemap.`, 422)
  if (home.status === 429 || home.status === 430)
    return bad(`${asked.host} is asking visitors to slow down. Try again in a few minutes.`, 422)
  if (!home.ok) return bad(`We couldn't open ${asked.host}. Check the address and try again.`, 422)

  // acme.com often answers on www.acme.com: the sitemap must use that address.
  const root = new URL(new URL(home.finalUrl).origin)
  const robotsUrl = new URL('/robots.txt', root).toString()
  const robots = await fetchPublic(robotsUrl, { maxBytes: 500_000 })
  const sitemap = await readSitemap(root, robots.text)
  const body: SiteStart = {
    origin: root.origin,
    domain: root.host,
    rules: generalRules(robots.text).slice(0, MAX_RULES),
    listed: sitemap.pages.length ? sitemap.pages : null,
    listedComplete: sitemap.complete,
  }
  return NextResponse.json(body)
}

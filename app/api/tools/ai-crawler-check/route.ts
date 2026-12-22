import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'

import { AI_CRAWLERS } from '@/features/site/lib/ai-crawlers'
import { crawlerVerdicts } from '@/features/site/lib/robots-ai-bots'
import { fetchPublic, siteRoot } from '@/features/site/lib/server/public-fetch'
import type { CrawlerCheckResult, CrawlerCheckRow } from '@/services/free-tools.service'

export const runtime = 'nodejs'

const MAX_ROBOTS_BYTES = 500_000

const requestSchema = z.object({
  url: z.string().trim().max(2000).optional(),
  robots: z.string().max(MAX_ROBOTS_BYTES).optional(),
})

function rows(robots: string): CrawlerCheckRow[] {
  const verdicts = crawlerVerdicts(
    robots,
    AI_CRAWLERS.map(c => c.bot),
  )
  return AI_CRAWLERS.flatMap((c, i) => {
    const v = verdicts[i]
    return v ? [{ ...v, company: c.company, owner: c.owner }] : []
  })
}

const bad = (error: string, status = 400): NextResponse => NextResponse.json({ error }, { status })

/** A robots.txt that is really an HTML page (common on single-page sites) is no robots.txt. */
const looksLikeHtml = (text: string): boolean => /^\s*(<!doctype|<html|<head|<body)/i.test(text)

async function fromSite(raw: string): Promise<NextResponse> {
  const root = siteRoot(raw)
  if (!root) return bad('Enter a website like yourbrand.com.')
  const robotsUrl = new URL('/robots.txt', root).toString()
  const res = await fetchPublic(robotsUrl, { maxBytes: MAX_ROBOTS_BYTES })
  const missing = res.status === 404 || res.status === 410 || (res.ok && looksLikeHtml(res.text))
  if (!res.ok && !missing)
    return bad(
      res.status
        ? `${root.host} answered ${res.status} for robots.txt. Paste the file instead.`
        : `We couldn't reach ${root.host}. Check the address, or paste your robots.txt instead.`,
      422,
    )
  const text = missing ? '' : res.text
  const body: CrawlerCheckResult = {
    source: 'url',
    domain: root.host,
    robotsUrl,
    found: !missing,
    results: rows(text),
  }
  return NextResponse.json(body)
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const parsed = requestSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return bad('Enter a website or paste a robots.txt file.')
  const { url, robots } = parsed.data
  if (robots?.trim()) {
    const body: CrawlerCheckResult = {
      source: 'pasted',
      domain: null,
      robotsUrl: null,
      found: true,
      results: rows(robots),
    }
    return NextResponse.json(body)
  }
  if (!url) return bad('Enter a website or paste a robots.txt file.')
  return fromSite(url)
}

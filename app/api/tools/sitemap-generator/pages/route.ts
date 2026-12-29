import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'

import { fetchPublic } from '@/features/site/lib/server/public-fetch'
import { requestLimit } from '@/features/site/lib/server/request-limit'
import { pageFacts } from '@/features/site/lib/sitemap/page-facts'
import { sameSite } from '@/features/site/lib/sitemap/site-rules'
import type { PageFacts } from '@/features/site/lib/sitemap/types'

export const runtime = 'nodejs'
export const maxDuration = 30

const MAX_BATCH = 6

const requestSchema = z.object({
  origin: z.string().url().max(300),
  urls: z.array(z.string().url().max(2000)).min(1).max(MAX_BATCH),
})
const withinLimit = requestLimit({ max: 1500, windowMs: 10 * 60_000 })

const bad = (error: string, status = 400): NextResponse => NextResponse.json({ error }, { status })

async function check(url: string): Promise<PageFacts> {
  const page = await fetchPublic(url, { timeoutMs: 10_000 })
  return pageFacts({ ...page, url })
}

/** Opens a few pages of one site and says what each one tells a sitemap. */
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!withinLimit(req.headers)) return bad('Too many pages at once. Wait a few minutes.', 429)
  const parsed = requestSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return bad('These pages could not be read.')
  const origin = new URL(parsed.data.origin)
  if (parsed.data.urls.some(url => !sameSite(new URL(url), origin)))
    return bad('These pages are not on the same site.')
  return NextResponse.json({ pages: await Promise.all(parsed.data.urls.map(check)) })
}

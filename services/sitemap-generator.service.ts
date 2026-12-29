import { z } from 'zod'

import { SitemapCrawl } from '@/features/site/lib/sitemap/crawl'
import type { CrawlProgress, SiteStart, SitemapResult } from '@/features/site/lib/sitemap/types'
import { postTool, type ToolOutcome } from '@/services/free-tools.service'

/**
 * Runs a sitemap crawl from the visitor's browser: our server opens a few pages per
 * request, so progress is live and a large site never outlasts one request.
 */

interface Pace {
  pages: number
  requests: number
  /** Rest between rounds. */
  restMs: number
}

const NORMAL: Pace = { pages: 4, requests: 2, restMs: 250 }
/** Once a site asks us to slow down, for the rest of the crawl. */
const GENTLE: Pace = { pages: 3, requests: 1, restMs: 1000 }
const BUSY_REST_MS = 10_000
const MAX_FAILED_ROUNDS = 3

const startSchema: z.ZodType<SiteStart> = z.object({
  origin: z.string(),
  domain: z.string(),
  rules: z.array(z.object({ allow: z.boolean(), path: z.string() })),
  listed: z.array(z.string()).nullable(),
  listedComplete: z.boolean(),
})

const pagesSchema = z.object({
  pages: z.array(
    z.object({
      url: z.string(),
      finalUrl: z.string(),
      status: z.number(),
      isHtml: z.boolean(),
      noindex: z.boolean(),
      canonical: z.string().nullable(),
      lastmod: z.string().nullable(),
      links: z.array(z.string()),
    }),
  ),
})

type PagesAnswer = z.infer<typeof pagesSchema>

export interface CrawlOptions {
  onProgress: (progress: CrawlProgress) => void
  /** Checked between requests: true ends the crawl and keeps what was found. */
  shouldStop: () => boolean
}

const openPages = (origin: string, urls: string[]): Promise<ToolOutcome<PagesAnswer>> =>
  postTool('/api/tools/sitemap-generator/pages', { origin, urls }, pagesSchema)

/**
 * Opens the batches together and files them in order. False when no page could be read;
 * after a few such rounds the crawl ends instead of knocking on a closed door.
 */
async function checkRound(
  crawl: SitemapCrawl,
  origin: string,
  batches: string[][],
): Promise<boolean> {
  const answers = await Promise.all(batches.map(urls => openPages(origin, urls)))
  const read = answers.map((answer, i) => {
    if (answer.ok) return answer.data.pages.map(page => crawl.record(page)).some(Boolean)
    crawl.recordFailed(batches[i] ?? [])
    return false
  })
  return read.some(Boolean)
}

function nextBatches(crawl: SitemapCrawl, { pages, requests }: Pace): string[][] {
  const batches = Array.from({ length: requests }, () => crawl.next(pages))
  return batches.filter(batch => batch.length > 0)
}

/** Waits in short steps, so "Stop" answers at once. */
async function rest(ms: number, shouldStop: () => boolean): Promise<void> {
  for (let left = ms; left > 0 && !shouldStop(); left -= 250)
    await new Promise(resolve => setTimeout(resolve, Math.min(left, 250)))
}

export async function generateSitemap(
  url: string,
  { onProgress, shouldStop }: CrawlOptions,
): Promise<ToolOutcome<SitemapResult>> {
  const start = await postTool('/api/tools/sitemap-generator/start', { url }, startSchema)
  if (!start.ok) return start

  const crawl = new SitemapCrawl(start.data)
  let failedRounds = 0
  while (!shouldStop() && failedRounds < MAX_FAILED_ROUNDS) {
    const pace = crawl.progress().slowed ? GENTLE : NORMAL
    const batches = nextBatches(crawl, pace)
    if (!batches.length) break
    onProgress(crawl.progress())
    const read = await checkRound(crawl, start.data.origin, batches)
    failedRounds = read ? 0 : failedRounds + 1
    onProgress(crawl.progress())
    await rest(failedRounds ? BUSY_REST_MS : pace.restMs, shouldStop)
  }

  const result = crawl.result(shouldStop() || failedRounds >= MAX_FAILED_ROUNDS)
  if (result.pages.length) return { ok: true, data: result }
  return { ok: false, error: noPagesMessage(result) }
}

function noPagesMessage({ domain, skipped }: SitemapResult): string {
  const reasons = new Set(skipped.map(s => s.reason))
  if (reasons.has('robots'))
    return `${domain} tells crawlers to stay out in its robots.txt, so there are no pages to list.`
  if (reasons.has('noindex'))
    return `The pages we opened on ${domain} are marked "noindex", so none belong in a sitemap.`
  return `We couldn't read any pages on ${domain}. The site may be blocking our reader.`
}

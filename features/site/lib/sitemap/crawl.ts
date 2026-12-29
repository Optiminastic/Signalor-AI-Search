import { PageQueue } from './page-queue'
import { isPrivatePath, normalizeUrl, pageKey, robotsAllow } from './site-rules'
import type {
  CrawlProgress,
  PageFacts,
  SiteStart,
  SitemapPage,
  SitemapResult,
  SkippedPage,
  SkipReason,
} from './types'

export const MAX_PAGES = 500
/** Pages opened at most, so a site full of redirects or errors still finishes. */
export const MAX_CHECKED = 800
/** Times one page is asked for when the site says it is too busy. */
const MAX_TRIES = 3

/** "Too many requests" (Shopify also uses 430) and "busy, come back later". */
const isBusy = (status: number): boolean => status === 429 || status === 430 || status === 503

/**
 * Follows a site's links page by page and sorts each one into the sitemap or the
 * left-out list. It opens nothing itself: `next()` says what to open, `record()` takes
 * what was found.
 */
export class SitemapCrawl {
  private readonly queue = new PageQueue()
  private readonly seen = new Set<string>()
  private readonly pages = new Map<string, SitemapPage>()
  private readonly skipped: SkippedPage[] = []
  private opened = 0
  private current: string
  private foundLinks = false
  private readonly tries = new Map<string, number>()
  private slowed = false

  constructor(private readonly site: SiteStart) {
    this.current = `${site.origin}/`
    this.add(this.current)
    for (const url of site.listed ?? []) this.add(url, true)
  }

  private add(raw: string, keepQuery = false): void {
    const url = normalizeUrl(raw, this.site.origin, { keepQuery })
    if (!url) return
    const key = pageKey(url)
    if (this.seen.has(key)) return
    this.seen.add(key)
    if (isPrivatePath(new URL(url).pathname)) this.skip(url, 'private')
    else if (!robotsAllow(this.site.rules, url)) this.skip(url, 'robots')
    else this.queue.add(url)
  }

  private skip(url: string, reason: SkipReason): void {
    this.skipped.push({ url, reason })
  }

  private get full(): boolean {
    return this.pages.size >= MAX_PAGES || this.opened >= MAX_CHECKED
  }

  /** The next pages to open, none when the crawl is done. */
  next(count: number): string[] {
    const batch: string[] = []
    while (batch.length < count && !this.full) {
      const url = this.queue.next()
      if (!url) break
      this.opened += 1
      batch.push(url)
    }
    if (batch[0]) this.current = batch[0]
    return batch
  }

  /** Files what a page told us. False when the site did not let us read it. */
  record(facts: PageFacts): boolean {
    if (isBusy(facts.status) && this.retryLater(facts.url)) return false
    for (const link of facts.links) this.add(link)
    const others = facts.links.some(l => {
      const url = normalizeUrl(l, this.site.origin)
      return url !== null && pageKey(url) !== '/'
    })
    if (others) this.foundLinks = true
    const reason = this.reasonToSkip(facts)
    if (reason) this.skip(facts.url, reason)
    else if (facts.isHtml && this.pages.size < MAX_PAGES) this.include(facts)
    return reason !== 'unreachable'
  }

  private retryLater(url: string): boolean {
    this.slowed = true
    const tries = (this.tries.get(url) ?? 0) + 1
    this.tries.set(url, tries)
    if (tries >= MAX_TRIES) return false
    this.opened -= 1
    this.queue.add(url)
    return true
  }

  /** Pages our server could not check at all. */
  recordFailed(urls: string[]): void {
    urls.forEach(url => this.skip(url, 'unreachable'))
  }

  private reasonToSkip(facts: PageFacts): SkipReason | null {
    const { status } = facts
    if (status === 0 || status === 401 || status === 403 || isBusy(status) || status >= 500)
      return 'unreachable'
    if (status >= 400) return 'broken'
    if (this.pointsElsewhere(facts.finalUrl, facts.url)) return 'redirect'
    if (facts.noindex) return 'noindex'
    if (facts.canonical && this.pointsElsewhere(facts.canonical, facts.url)) return 'duplicate'
    return null
  }

  /** True when `target` is a different page, which then gets its own check. */
  private pointsElsewhere(target: string, from: string): boolean {
    const keepQuery = new URL(from).search !== ''
    const url = normalizeUrl(target, this.site.origin, { keepQuery })
    if (url && pageKey(url) === pageKey(from)) return false
    this.add(target, true)
    return true
  }

  private include(facts: PageFacts): void {
    const own = facts.canonical ?? facts.finalUrl
    const keepQuery = new URL(facts.url).search !== ''
    const url = normalizeUrl(own, this.site.origin, { keepQuery }) ?? facts.url
    this.pages.set(pageKey(url), { url, lastmod: facts.lastmod })
  }

  progress(): CrawlProgress {
    return {
      checked: this.opened,
      included: this.pages.size,
      skipped: this.skipped.length,
      waiting: this.queue.size,
      current: this.current,
      slowed: this.slowed,
    }
  }

  private missing(): string[] | null {
    if (!this.site.listed || !this.site.listedComplete) return null
    const listed = new Set(
      this.site.listed.flatMap(raw => {
        const url = normalizeUrl(raw, this.site.origin, { keepQuery: true })
        return url ? [pageKey(url)] : []
      }),
    )
    return [...this.pages].filter(([key]) => !listed.has(key)).map(([, page]) => page.url)
  }

  result(stoppedEarly: boolean): SitemapResult {
    const waiting = this.queue.size > 0
    return {
      domain: this.site.domain,
      pages: [...this.pages.values()],
      skipped: this.skipped,
      hadSitemap: this.site.listed !== null,
      missing: this.missing(),
      limited: this.full && waiting,
      stoppedEarly: stoppedEarly && waiting && !this.full,
      noLinks: !this.foundLinks,
    }
  }
}

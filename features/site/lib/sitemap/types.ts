/** Shapes shared by the sitemap generator's server routes, crawl and screens. */

export interface RobotsRule {
  allow: boolean
  path: string
}

/** What the server learns about a site before the crawl starts. */
export interface SiteStart {
  /** Origin the site really answers on, e.g. `https://www.acme.com`. */
  origin: string
  domain: string
  rules: RobotsRule[]
  /** Addresses in the site's current sitemap, null when it has none we can read. */
  listed: string[] | null
  /** False when the current sitemap was too big or partly unreadable. */
  listedComplete: boolean
}

/** What one page says about itself. */
export interface PageFacts {
  url: string
  finalUrl: string
  /** HTTP status, 0 when nothing answered. */
  status: number
  isHtml: boolean
  noindex: boolean
  canonical: string | null
  /** `YYYY-MM-DD` stated by the page, never guessed. */
  lastmod: string | null
  links: string[]
}

export type SkipReason =
  | 'broken'
  | 'redirect'
  | 'noindex'
  | 'duplicate'
  | 'robots'
  | 'private'
  | 'unreachable'

export interface SitemapPage {
  url: string
  lastmod: string | null
}

export interface SkippedPage {
  url: string
  reason: SkipReason
}

export interface CrawlProgress {
  checked: number
  included: number
  skipped: number
  waiting: number
  current: string
  /** The site asked us to slow down, so we are going gently. */
  slowed: boolean
}

export interface SitemapResult {
  domain: string
  pages: SitemapPage[]
  skipped: SkippedPage[]
  hadSitemap: boolean
  /** Pages found but not in the current sitemap, null when that can't be compared. */
  missing: string[] | null
  /** The page limit was reached with pages still waiting. */
  limited: boolean
  stoppedEarly: boolean
  /** No links were found, which usually means they only appear through JavaScript. */
  noLinks: boolean
}

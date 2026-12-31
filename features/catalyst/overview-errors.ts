/**
 * The Overview's "Site errors" card, from the SiteOne crawl report. Pure: no React.
 */
import type { SiteOneReport } from '@/lib/api/siteone'

export type ErrorSeverity = 'critical' | 'warning' | 'notice'

export interface SiteError {
  severity: ErrorSeverity
  text: string
  /** Pages the error is on, when the crawler says. */
  pages?: number | null
}

export interface SiteErrors {
  critical: number
  warning: number
  notice: number
  /** The worst findings first, capped. */
  top: SiteError[]
  /** Every finding, worst first. */
  all?: SiteError[]
  brokenLinks: number
  redirects: number
  security: number
  pagesCrawled: number
}

export const TOP_ERRORS = 4
const SEVERITY: Record<string, ErrorSeverity> = {
  CRITICAL: 'critical',
  WARNING: 'warning',
  NOTICE: 'notice',
}
const ORDER: ErrorSeverity[] = ['critical', 'warning', 'notice']

/** Errors from a crawl report; null when the crawl didn't run. OK and INFO findings aren't errors. */
export function siteErrors(report: SiteOneReport | null | undefined): SiteErrors | null {
  if (!report) return null
  const found = report.findings
    .map(f => ({ severity: SEVERITY[f.status.toUpperCase()], text: f.text.trim() }))
    .filter((f): f is SiteError => Boolean(f.severity) && f.text !== '')
  const count = (s: ErrorSeverity): number => found.filter(f => f.severity === s).length
  const all = [...found].sort((a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity))
  return {
    critical: count('critical'),
    warning: count('warning'),
    notice: count('notice'),
    top: all.slice(0, TOP_ERRORS),
    all,
    brokenLinks: report.counts.broken_links,
    redirects: report.counts.redirects,
    security: report.counts.security_findings,
    pagesCrawled: report.counts.pages_crawled,
  }
}

/** Sample errors for design previews (NEXT_PUBLIC_OVERVIEW_DEMO). */
export const DEMO_SITE_ERRORS: SiteErrors = {
  critical: 2,
  warning: 5,
  notice: 9,
  top: [
    { severity: 'critical', text: '14 pages return 404 Not Found' },
    { severity: 'critical', text: 'robots.txt blocks GPTBot on /blog/' },
    { severity: 'warning', text: '23 pages are missing a meta description' },
    { severity: 'warning', text: 'Largest images over 500 KB on 8 product pages' },
  ],
  brokenLinks: 14,
  redirects: 37,
  security: 1,
  pagesCrawled: 412,
}

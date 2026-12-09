/**
 * Filters and counts for Website > Site audit (CodoSEO's crawl). Pure: no React.
 * Mirrors the Site Audit dashboard's page explorer: response codes, indexability and
 * issues by severity, each with a page count.
 */
import type { CodoseoCrawl, CodoseoPage, CodoseoSeverity } from '@/lib/api/siteAuditCodoseo'

export type FacetGroup = 'all' | 'status' | 'indexability' | 'issue'

export interface Facet {
  group: FacetGroup
  /** Status class ("2xx"…), indexability value, or check id; empty for "all". */
  value: string
  label: string
  count: number
  severity?: CodoseoSeverity
}

export const SEVERITY_ORDER: CodoseoSeverity[] = ['critical', 'warning', 'notice']

/** "links_to_redirect" -> "Links to redirect": an id in words, for anything unlabelled. */
export function humanize(id: string): string {
  const words = id.replace(/[_-]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** A check as people read it: its label, else CodoSEO's title, else its id in words. */
export function checkLabel(id: string, checks: CodoseoCrawl['checks']): string {
  const check = checks[id]
  return check?.label || check?.title || humanize(id)
}

const STATUS_CLASSES: { value: string; label: string; test: (s: number | null) => boolean }[] = [
  { value: '2xx', label: '2xx Success', test: s => s !== null && s >= 200 && s < 300 },
  { value: '3xx', label: '3xx Redirect', test: s => s !== null && s >= 300 && s < 400 },
  { value: '4xx', label: '4xx Client error', test: s => s !== null && s >= 400 && s < 500 },
  { value: '5xx', label: '5xx Server error', test: s => s !== null && s >= 500 },
  { value: 'none', label: 'No response', test: s => s === null || s === 0 },
]

function matches(page: CodoseoPage, facet: Pick<Facet, 'group' | 'value'>): boolean {
  if (facet.group === 'status') {
    return STATUS_CLASSES.find(c => c.value === facet.value)?.test(page.status) ?? false
  }
  if (facet.group === 'indexability') return page.indexability === facet.value
  if (facet.group === 'issue') return page.issues.includes(facet.value)
  return true
}

export function statusFacets(pages: CodoseoPage[]): Facet[] {
  return STATUS_CLASSES.map(c => ({
    group: 'status' as const,
    value: c.value,
    label: c.label,
    count: pages.filter(p => c.test(p.status)).length,
  }))
}

export function indexabilityFacets(pages: CodoseoPage[]): Facet[] {
  const counts = new Map<string, number>()
  for (const p of pages) {
    const key = p.indexability ?? 'unknown'
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .map(([value, count]) => ({
      group: 'indexability' as const,
      value,
      label: humanize(value),
      count,
    }))
}

/** One facet per check that fired, worst severity first, then most pages. */
export function issueFacets(crawl: CodoseoCrawl): Facet[] {
  const counts = new Map<string, number>()
  for (const p of crawl.pages) for (const id of p.issues) counts.set(id, (counts.get(id) ?? 0) + 1)
  return [...counts]
    .map(([value, count]) => {
      const check = crawl.checks[value]
      return {
        group: 'issue' as const,
        value,
        label: checkLabel(value, crawl.checks),
        count,
        severity: check?.severity ?? 'notice',
      }
    })
    .sort(
      (a, b) =>
        SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) ||
        b.count - a.count,
    )
}

/** How many distinct checks fired at each severity. */
export function severityCounts(crawl: CodoseoCrawl): Record<CodoseoSeverity, number> {
  const out: Record<CodoseoSeverity, number> = { critical: 0, warning: 0, notice: 0 }
  for (const f of issueFacets(crawl)) if (f.severity) out[f.severity] += 1
  return out
}

/** Pages in the selected facet whose URL or title contains the search text. */
export function filterPages(
  pages: CodoseoPage[],
  facet: Pick<Facet, 'group' | 'value'>,
  search: string,
): CodoseoPage[] {
  const q = search.trim().toLowerCase()
  return pages.filter(
    p =>
      matches(p, facet) &&
      (!q || p.url.toLowerCase().includes(q) || (p.title ?? '').toLowerCase().includes(q)),
  )
}

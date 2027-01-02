/**
 * Signals > Visibility > Cited URLs: filters, counts and the next step for each
 * cited page. Pure: no React.
 */
import type { ChangeBadgeStatus } from '@/features/catalyst/components/overview/ChangeStatusBadge'
import type { CitedUrl, CitedUrls } from '@/lib/api/cited-urls'

export type KindFilter = 'all' | CitedUrl['kind']
export type StatusFilter = 'all' | 'new' | 'increased' | 'decreased' | 'lost'

/** Where a page's next step lives: a dashboard page plus its query string. */
export interface PageAction {
  label: string
  page: string
  query: string
}

export const KIND_LABEL: Record<CitedUrl['kind'], string> = {
  owned: 'Your site',
  competitor: 'Competitor',
  third_party: 'Other site',
}

/** The backend's "steady" is the Overview's "stable". */
export function badgeStatus(status: NonNullable<CitedUrl['status']>): ChangeBadgeStatus {
  return status === 'steady' ? 'stable' : status
}

/** Rows of one kind and one status ("all" keeps everything). */
export function filterRows(rows: CitedUrl[], kind: KindFilter, status: StatusFilter): CitedUrl[] {
  return rows.filter(
    r => (kind === 'all' || r.kind === kind) && (status === 'all' || r.status === status),
  )
}

/** Rows whose site, title or address holds the text. A pasted link works too. */
export function searchRows(rows: CitedUrl[], query: string): CitedUrl[] {
  const text = query
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '')
  if (!text) return rows
  return rows.filter(r =>
    [`${r.domain}${pagePath(r.url)}`, r.title].some(value => value.toLowerCase().includes(text)),
  )
}

/** How many rows each kind tab holds. */
export function kindCounts(rows: CitedUrl[]): Record<KindFilter, number> {
  const count = (kind: CitedUrl['kind']): number => rows.filter(r => r.kind === kind).length
  return {
    all: rows.length,
    owned: count('owned'),
    competitor: count('competitor'),
    third_party: count('third_party'),
  }
}

/** How many rows each status tab holds. */
export function statusCounts(rows: CitedUrl[]): Record<StatusFilter, number> {
  const count = (status: StatusFilter): number => rows.filter(r => r.status === status).length
  return {
    all: rows.length,
    new: count('new'),
    increased: count('increased'),
    decreased: count('decreased'),
    lost: count('lost'),
  }
}

/**
 * The next step for a cited page: improve your own page, get onto a third-party
 * page that AI trusts, or see what a competitor's page does better.
 */
export function pageAction(row: CitedUrl): PageAction {
  if (row.kind === 'owned') return { label: 'Improve page', page: 'content', query: '' }
  if (row.kind === 'competitor') {
    return { label: 'Compare', page: 'visibility', query: '?tab=competitors' }
  }
  return { label: 'Get listed', page: 'backlinks', query: '' }
}

/** The page's path for display, e.g. "/blog/best-3d-printers" ("/" for a home page). */
export function pagePath(url: string): string {
  try {
    const { pathname, search } = new URL(url)
    return `${pathname}${search}`
  } catch {
    return url
  }
}

/** The listed rows of the focus pages, in the server's order; pages not in the list are left out. */
export function focusRows(data: Pick<CitedUrls, 'focus' | 'urls'>): CitedUrl[] {
  const byUrl = new Map(data.urls.map(row => [row.url, row]))
  return data.focus.urls.flatMap(url => byUrl.get(url) ?? [])
}

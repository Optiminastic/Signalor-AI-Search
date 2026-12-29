/**
 * "Citation changes" for the Overview: every source cited in the latest analysis,
 * compared with the analysis before. Pure: no React.
 */
import { isDomainCategory, type DomainCategory } from '@/features/catalyst/domain-categories'
import type { CitationStats, PreviousCitations } from '@/hooks/useCitations'

export type ChangeStatus = 'new' | 'increased' | 'decreased' | 'stable'
export type ChangeTab = 'top' | ChangeStatus

/** A share that moved less than this many points counts as stable. */
export const STABLE_WITHIN = 0.5

export interface ChangeRow {
  domain: string
  isBrand: boolean
  isCompetitor: boolean
  /** What kind of site it is; absent while it isn't classified yet. */
  category?: DomainCategory
  /** Citations in the latest analysis. */
  count: number
  /** Share of all citations now, 0-100, one decimal. */
  share: number
  /** Share of AI answers that cite this source at least once, 0-100; null when unknown. */
  coverage: number | null
  /** Share in the analysis before; null when the site wasn't cited then. */
  previousShare: number | null
  /** Points moved since then; null for a new source. */
  change: number | null
  status: ChangeStatus
}

const round = (v: number): number => Math.round(v * 10) / 10
const shareOf = (count: number, total: number): number =>
  total > 0 ? round((count / total) * 100) : 0

function statusOf(change: number | null): ChangeStatus {
  if (change === null) return 'new'
  if (Math.abs(change) < STABLE_WITHIN) return 'stable'
  return change > 0 ? 'increased' : 'decreased'
}

/** Every source cited now, with its share then and now, biggest first. */
export function citationChanges(
  current: CitationStats,
  previous: PreviousCitations | undefined,
): ChangeRow[] {
  const before = new Map(
    (previous?.domains ?? []).map(d => [d.domain, shareOf(d.total, previous?.total ?? 0)]),
  )
  return current.domains
    .map(d => {
      const share = shareOf(d.total, current.total)
      const previousShare = previous ? (before.get(d.domain) ?? null) : null
      const change = previousShare === null ? null : round(share - previousShare)
      return {
        domain: d.domain,
        isBrand: d.isBrand,
        isCompetitor: d.isCompetitor,
        count: d.total,
        share,
        coverage: d.coverage ?? null,
        previousShare,
        change,
        status: previous ? statusOf(change) : 'stable',
      }
    })
    .sort((a, b) => b.share - a.share)
}

export type DomainTypes = ReadonlyMap<string, DomainCategory>

const bareDomain = (domain: string): string => domain.toLowerCase().replace(/^www\./, '')

/** Domain to site type, leaving out the ones still being classified. */
export function domainTypes(domains: { domain: string; category: string | null }[]): DomainTypes {
  const types = new Map<string, DomainCategory>()
  for (const { domain, category } of domains) {
    if (category && isDomainCategory(category)) types.set(bareDomain(domain), category)
  }
  return types
}

/** One site's type, when it is known. */
export function typeOf(types: DomainTypes, domain: string): DomainCategory | undefined {
  return types.get(bareDomain(domain))
}

/** The same rows, each with its site type when known. */
export function withTypes(rows: ChangeRow[], types: DomainTypes): ChangeRow[] {
  return rows.map(r => ({ ...r, category: typeOf(types, r.domain) }))
}

/** The rows for a tab: all by share for "top", else that status, biggest move first. */
export function rowsForTab(rows: ChangeRow[], tab: ChangeTab): ChangeRow[] {
  if (tab === 'top') return rows
  const picked = rows.filter(r => r.status === tab)
  if (tab === 'increased') return [...picked].sort((a, b) => (b.change ?? 0) - (a.change ?? 0))
  if (tab === 'decreased') return [...picked].sort((a, b) => (a.change ?? 0) - (b.change ?? 0))
  return picked
}

/** How many rows each tab holds. */
export function tabCounts(rows: ChangeRow[]): Record<ChangeTab, number> {
  const count = (status: ChangeStatus): number => rows.filter(r => r.status === status).length
  return {
    top: rows.length,
    new: count('new'),
    increased: count('increased'),
    decreased: count('decreased'),
    stable: count('stable'),
  }
}

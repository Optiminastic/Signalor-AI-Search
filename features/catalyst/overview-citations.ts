/**
 * "Top cited sources" for the Overview: the sites AI engines cite most when they
 * answer your prompts, each as a share of all citations. Pure: no React.
 */
import type { CitationStats } from '@/hooks/useCitations'

export interface SourceRow {
  domain: string
  /** Share of all citations, 0-100, one decimal. */
  share: number
  isBrand: boolean
  isCompetitor: boolean
}

/** Rows shown by default. */
export const SOURCES_SHOWN = 6

const shareOf = (count: number, total: number): number =>
  total > 0 ? Math.round((count / total) * 1000) / 10 : 0

/**
 * The most-cited sites, biggest first. Your own site is always included: when it
 * isn't in the top `limit`, it is added as the last row so you see where you stand.
 */
export function topSources(stats: CitationStats, limit = SOURCES_SHOWN): SourceRow[] {
  const rows = [...stats.domains]
    .sort((a, b) => b.total - a.total)
    .map(d => ({
      domain: d.domain,
      share: shareOf(d.total, stats.total),
      isBrand: d.isBrand,
      isCompetitor: d.isCompetitor,
    }))
  const top = rows.slice(0, limit)
  const brand = rows.find(r => r.isBrand)
  if (brand && !top.includes(brand)) top.push(brand)
  return top
}

export interface CitationSplit {
  brand: number
  competitor: number
  other: number
}

/** Yours / competitors / everyone else, as shares of all citations (0-100, one decimal). */
export function citationSplit(stats: CitationStats): CitationSplit {
  return {
    brand: shareOf(stats.brand, stats.total),
    competitor: shareOf(stats.competitor, stats.total),
    other: shareOf(stats.other, stats.total),
  }
}

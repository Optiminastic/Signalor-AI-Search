import type { Citations } from '@/lib/api/analyzer'

export type SourceKind = 'yours' | 'rival' | 'other'

export interface CitationSummary {
  total: number
  yours: number
  rivals: number
  other: number
  /** Share of all citations, whole numbers. */
  yoursPct: number
  rivalsPct: number
  otherPct: number
  sites: number
}

export interface CitedSource {
  domain: string
  cited: number
  share: number
  kind: SourceKind
  exampleUrl: string
}

const pct = (n: number, total: number): number => (total > 0 ? Math.round((n / total) * 100) : 0)

/** Totals split into your site, rivals' sites and everyone else. Pure. */
export function citationSummary(c: Citations): CitationSummary {
  const total = c.total_citations
  const other = Math.max(total - c.brand_citations - c.competitor_citations, 0)
  return {
    total,
    yours: c.brand_citations,
    rivals: c.competitor_citations,
    other,
    yoursPct: pct(c.brand_citations, total),
    rivalsPct: pct(c.competitor_citations, total),
    otherPct: pct(other, total),
    sites: c.domains.length,
  }
}

function kindOf(d: { is_brand: boolean; is_competitor: boolean }): SourceKind {
  if (d.is_brand) return 'yours'
  return d.is_competitor ? 'rival' : 'other'
}

/** Sources most-cited first, with their share and whose site it is. Pure. */
export function citedSources(c: Citations): CitedSource[] {
  return [...c.domains]
    .sort((a, b) => b.total - a.total || a.domain.localeCompare(b.domain))
    .map(d => ({
      domain: d.domain,
      cited: d.total,
      share: pct(d.total, c.total_citations),
      kind: kindOf(d),
      exampleUrl: /^https?:\/\//i.test(d.sample_url) ? d.sample_url : '',
    }))
}

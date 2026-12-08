'use client'

import { useQueries } from '@tanstack/react-query'

import type { RunSummary } from '@/lib/api/analyzer'
import { getSiteAudit, type SiteAuditOverview } from '@/lib/api/siteAudit'

export interface SiteAuditPoint {
  /** ISO date of the analysis. */
  date: string
  overview: SiteAuditOverview
}

interface SiteAuditHistory {
  /** Site Audit analyses, oldest first (runs made by the legacy pipeline are left out). */
  points: SiteAuditPoint[]
  isLoading: boolean
}

/**
 * The Site Audit Overview of each completed run (newest first in `runs`), one query per
 * run slug, cached with the Overview's own query so the latest run is fetched once.
 */
export function useSiteAuditHistory(runs: RunSummary[]): SiteAuditHistory {
  const results = useQueries({
    queries: runs.map(run => ({
      queryKey: ['catalyst', 'site-audit', run.slug],
      queryFn: () => getSiteAudit(run.slug),
    })),
  })
  const points: SiteAuditPoint[] = []
  results.forEach((r, i) => {
    const overview = r.data?.overview
    const run = runs[i]
    if (overview && run?.created_at) points.push({ date: run.created_at, overview })
  })
  return { points: points.reverse(), isLoading: results.some(r => r.isLoading) }
}

'use client'

import { useQuery } from '@tanstack/react-query'

import { getSiteAudit, type SiteAuditOverview, type SiteAuditRun } from '@/lib/api/siteAudit'

/** While an analysis is running, refresh this often so the Overview fills in when it finishes. */
const RUNNING_REFRESH_MS = 5_000
const FINISHED = new Set(['complete', 'failed'])

interface UseSiteAuditResult {
  /** The Site Audit Overview, or null when this run used the legacy pipeline. */
  overview: SiteAuditOverview | null
  run: SiteAuditRun | undefined
  isLoading: boolean
  isError: boolean
}

/** The run's Site Audit Overview (docs/site-audit/PLAN.md in ranking-be). */
export function useSiteAudit(slug: string | undefined): UseSiteAuditResult {
  const query = useQuery({
    queryKey: ['catalyst', 'site-audit', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getSiteAudit(slug as string),
    refetchInterval: q =>
      q.state.data && !FINISHED.has(q.state.data.status) ? RUNNING_REFRESH_MS : false,
  })
  return {
    overview: query.data?.overview ?? null,
    run: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  }
}

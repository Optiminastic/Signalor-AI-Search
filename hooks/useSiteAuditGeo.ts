'use client'

import { useQuery } from '@tanstack/react-query'

import { getSiteAuditGeo, type AiReadiness } from '@/lib/api/siteAuditGeo'

interface UseSiteAuditGeoResult {
  data: AiReadiness | null
  isLoading: boolean
}

/** The run's AI readiness from its Site Audit (Website > Crawlers). */
export function useSiteAuditGeo(slug: string | undefined): UseSiteAuditGeoResult {
  const query = useQuery({
    queryKey: ['catalyst', 'site-audit-geo', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getSiteAuditGeo(slug as string),
  })
  return { data: query.data ?? null, isLoading: query.isLoading }
}

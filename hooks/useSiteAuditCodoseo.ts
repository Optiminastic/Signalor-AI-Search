'use client'

import { useQuery } from '@tanstack/react-query'

import { getSiteAuditCodoseo, type CodoseoCrawl } from '@/lib/api/siteAuditCodoseo'

interface UseSiteAuditCodoseoResult {
  data: CodoseoCrawl | null
  isLoading: boolean
  isError: boolean
}

/** CodoSEO's crawl from the run's Site Audit (Website > Site audit). */
export function useSiteAuditCodoseo(slug: string | undefined): UseSiteAuditCodoseoResult {
  const query = useQuery({
    queryKey: ['catalyst', 'site-audit-codoseo', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getSiteAuditCodoseo(slug as string),
  })
  return { data: query.data ?? null, isLoading: query.isLoading, isError: query.isError }
}

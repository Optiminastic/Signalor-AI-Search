'use client'

import { DEMO_SITE_ERRORS, siteErrors, type SiteErrors } from '@/features/catalyst/overview-errors'
import { siteAuditErrors } from '@/features/catalyst/overview-site-audit'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useSiteAudit } from '@/hooks/useSiteAudit'
import { useSiteOne } from '@/hooks/useSiteOne'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'

export interface SiteErrorsState {
  errors: SiteErrors | null
  isLoading: boolean
  isError: boolean
}

/**
 * The Overview's site errors: from the Site Audit (all four crawlers) when the run used it,
 * else the latest SiteOne crawl; sample errors in design previews.
 */
export function useSiteErrors(): SiteErrorsState {
  const { slug } = useActiveProject()
  const audit = useSiteAudit(DEMO ? undefined : slug)
  const query = useSiteOne(DEMO ? undefined : slug)
  if (DEMO) return { errors: DEMO_SITE_ERRORS, isLoading: false, isError: false }
  if (audit.overview)
    return { errors: siteAuditErrors(audit.overview), isLoading: false, isError: false }
  return {
    errors: siteErrors(query.data),
    isLoading: query.isLoading || audit.isLoading,
    isError: query.isError,
  }
}

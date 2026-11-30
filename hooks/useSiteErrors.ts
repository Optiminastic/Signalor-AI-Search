'use client'

import { DEMO_SITE_ERRORS, siteErrors, type SiteErrors } from '@/features/catalyst/overview-errors'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useSiteOne } from '@/hooks/useSiteOne'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'

export interface SiteErrorsState {
  errors: SiteErrors | null
  isLoading: boolean
  isError: boolean
}

/** The Overview's site errors: from the latest SiteOne crawl, or sample errors in design previews. */
export function useSiteErrors(): SiteErrorsState {
  const { slug } = useActiveProject()
  const query = useSiteOne(DEMO ? undefined : slug)
  if (DEMO) return { errors: DEMO_SITE_ERRORS, isLoading: false, isError: false }
  return { errors: siteErrors(query.data), isLoading: query.isLoading, isError: query.isError }
}

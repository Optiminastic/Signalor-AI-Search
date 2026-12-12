'use client'

import { useActiveProject } from '@/hooks/useActiveProject'

import { siteHost } from './marketplace-format'

export interface BrandSite {
  slug: string | undefined
  brandUrl: string
  brandHost: string
}

/** The active brand's run slug and site, which an order must link to. */
export function useBrandSite(): BrandSite {
  const { slug, activeOrg } = useActiveProject()
  const url = activeOrg?.url ?? ''
  return { slug, brandUrl: url, brandHost: siteHost(url) }
}

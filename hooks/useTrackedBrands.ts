'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { hostOf } from '@/features/catalyst/brand-terms'
import type { TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getCompetitors } from '@/lib/api/analyzer'
import { queryKeys } from '@/lib/query-keys'

/** Your brand plus the competitors this brand tracks, for matching inside AI answers. */
export function useTrackedBrands(slug: string | undefined): TrackedBrand[] {
  const { activeOrg } = useActiveProject()
  const { data } = useQuery({
    queryKey: queryKeys.catalyst.competitors(slug ?? ''),
    enabled: Boolean(slug),
    queryFn: () => getCompetitors(slug as string),
  })
  const name = activeOrg?.name ?? ''
  const url = activeOrg?.url ?? ''

  return useMemo(() => {
    const own: TrackedBrand = { name, domain: hostOf(url), isBrand: true }
    const rivals = (data ?? [])
      .map(c => ({ name: c.name.trim(), domain: hostOf(c.url), isBrand: false }))
      .filter(c => c.name && c.domain !== own.domain)
    const seen = new Set<string>()
    return [own, ...rivals].filter(b => {
      const key = b.name.toLowerCase()
      if (!b.name || seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [data, name, url])
}

'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { applyEdits, type SowActivity, type SowEdits } from '@/features/catalyst/plan/master-sow'
import { MASTER_SOW } from '@/features/catalyst/plan/master-sow-data'
import { indexActivities } from '@/features/catalyst/plan/sow-line'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getMasterSow } from '@/lib/api/master-sow'
import { queryKeys } from '@/lib/query-keys'

/**
 * The 30 SOW activities with the brand's saved quantity and SLA edits applied, by id.
 * Shares the Master SOW sheet's query, so the Plan tab does not fetch it twice.
 */
export function useSowActivities(): ReadonlyMap<string, SowActivity> {
  const { email, slug } = useActiveProject()
  const { data } = useQuery({
    queryKey: queryKeys.catalyst.masterSow(slug ?? ''),
    enabled: Boolean(email && slug),
    queryFn: () => getMasterSow(slug as string, email as string),
  })
  return useMemo(
    () => indexActivities(applyEdits(MASTER_SOW, (data?.edits ?? {}) as SowEdits)),
    [data?.edits],
  )
}

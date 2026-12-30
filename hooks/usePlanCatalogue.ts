'use client'

import { useQuery, type UseQueryResult } from '@tanstack/react-query'

import { getPlanCatalogue, type PlanCatalogue } from '@/lib/api/plans'
import { useSession } from '@/lib/auth-client'
import { queryKeys } from '@/lib/query-keys'

/** The plan ladder for the signed-in account: individual and brand, or agency. */
export function usePlanCatalogue(): UseQueryResult<PlanCatalogue> {
  const { data: session } = useSession()
  const email = session?.user?.email ?? ''
  return useQuery({
    queryKey: queryKeys.catalyst.planCatalogue(email),
    queryFn: getPlanCatalogue,
    enabled: Boolean(email),
  })
}

'use client'

import { useQuery, type UseQueryResult } from '@tanstack/react-query'

import { getCredits, type Credits } from '@/lib/api/credits'
import { useSession } from '@/lib/auth-client'
import { queryKeys } from '@/lib/query-keys'

/** The signed-in account's credit wallet: balance, rupee value and recent history. */
export function useCredits(): UseQueryResult<Credits> {
  const { data: session } = useSession()
  const email = session?.user?.email ?? ''
  return useQuery({
    queryKey: queryKeys.catalyst.credits(email),
    queryFn: getCredits,
    enabled: Boolean(email),
  })
}

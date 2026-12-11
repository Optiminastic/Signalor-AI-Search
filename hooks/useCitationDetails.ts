'use client'

import { useQuery } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { getCitations, type Citations } from '@/lib/api/analyzer'

/** Citation totals and the most-cited sources for the active brand's latest run. */
export function useCitationDetails(): {
  data: Citations | undefined
  isLoading: boolean
  isError: boolean
} {
  const { slug } = useActiveProject()
  const query = useQuery({
    queryKey: ['catalyst', 'agent-citations', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getCitations(slug as string),
  })
  return { data: query.data, isLoading: query.isLoading, isError: query.isError }
}

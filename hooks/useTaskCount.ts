'use client'

import { useQuery } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { getActions } from '@/lib/api/analyzer'

const DONE = new Set(['completed', 'verified'])

/**
 * Number of open (not-done) GEO tasks of the active brand, matching the Actions
 * board (admin: the agency's tasks, member: their assigned, individual: their own;
 * then that brand's). Drives the sidebar badge; 0 hides it.
 */
export function useTaskCount(): number {
  const { email, activeOrg } = useActiveProject()
  const orgId = activeOrg?.id
  const { data } = useQuery({
    queryKey: ['catalyst', 'task-count', email ?? '', orgId ?? 0],
    enabled: Boolean(email && orgId),
    queryFn: async (): Promise<number> => {
      const actions = await getActions(email as string, orgId)
      return actions.filter(a => !DONE.has(a.status)).length
    },
  })
  return data ?? 0
}

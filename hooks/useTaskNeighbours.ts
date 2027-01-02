'use client'

import { useQuery } from '@tanstack/react-query'

import {
  neighboursOf,
  type Neighbours,
} from '@/features/catalyst/components/tasks/detail/action-page-model'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getActions } from '@/lib/api/analyzer'

/** Where this action sits among the brand's actions; null until the list is known. */
export function useTaskNeighbours(taskId: number): Neighbours | null {
  const { email, activeOrg } = useActiveProject()
  const orgId = activeOrg?.id
  const { data } = useQuery({
    // Under ['catalyst', 'tasks'] so a status change refreshes it with the rest.
    queryKey: ['catalyst', 'tasks', 'order', email ?? '', orgId ?? 0],
    enabled: Boolean(email && orgId),
    queryFn: async () => (await getActions(email as string, orgId)).map(a => a.id),
  })
  return data ? neighboursOf(data, taskId) : null
}

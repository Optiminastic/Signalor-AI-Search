'use client'

import { useQuery } from '@tanstack/react-query'

import { getAgentStatus, type AgentStatus } from '@/lib/api/agent-mode-status'
import { queryKeys } from '@/lib/query-keys'

/** Connections change rarely; a minute is fresh enough for a status line. */
const STATUS_STALE_MS = 60_000

export function useAgentStatus(orgSlug: string): AgentStatus | null {
  const query = useQuery({
    queryKey: queryKeys.agentMode.status(orgSlug),
    queryFn: () => getAgentStatus(orgSlug),
    enabled: Boolean(orgSlug),
    staleTime: STATUS_STALE_MS,
  })
  return query.data ?? null
}

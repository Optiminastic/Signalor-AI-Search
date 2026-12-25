'use client'

import { useQuery } from '@tanstack/react-query'

import { getBrain, type AgentBrain } from '@/lib/api/agent-mode-brain'
import { queryKeys } from '@/lib/query-keys'

const STALE_MS = 60_000

interface AgentBrainState {
  brain: AgentBrain | null
  loading: boolean
  /** Why the map could not be read, in words safe to show; null when it was. */
  error: string | null
  retry: () => void
}

/** The brand's brain map, read while its panel is open. */
export function useAgentBrain(orgSlug: string): AgentBrainState {
  const query = useQuery({
    queryKey: queryKeys.agentMode.brain(orgSlug),
    queryFn: () => getBrain(orgSlug),
    staleTime: STALE_MS,
  })
  return {
    brain: query.data ?? null,
    loading: query.isLoading,
    error: query.error ? query.error.message : null,
    retry: () => void query.refetch(),
  }
}

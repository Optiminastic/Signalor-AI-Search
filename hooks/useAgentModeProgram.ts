'use client'

import { useQuery } from '@tanstack/react-query'

import { agentUnavailableReason } from '@/features/catalyst/agent-access'
import { useViewAsOwner } from '@/hooks/usePlatformViewer'
import { ensureProgram, type AgentProgram } from '@/lib/api/agent-mode'
import { AgentModeError } from '@/lib/api/agent-mode-request'
import { queryKeys } from '@/lib/query-keys'

const PROGRAM_STALE_MS = 60_000

interface AgentModeProgram {
  program: AgentProgram | null
  isLoading: boolean
  /** Why the Agent can't open (no access, not on Pro/Max, not configured), in plain words. */
  error: string | null
}

/**
 * The brand's Agent mode program. Creating it is idempotent, so the first visit
 * starts the program and later visits just read it back.
 */
function reasonFor(error: Error, viewing: boolean): string {
  const status = error instanceof AgentModeError ? error.status : null
  return agentUnavailableReason({ status, message: error.message, viewing })
}

export function useAgentModeProgram(orgSlug: string | undefined): AgentModeProgram {
  const viewing = Boolean(useViewAsOwner())
  const query = useQuery({
    // Keyed by who is being viewed, so a staff view never reuses the viewer's own answer.
    queryKey: [...queryKeys.agentMode.program(orgSlug ?? ''), viewing],
    queryFn: () => ensureProgram(orgSlug ?? ''),
    enabled: Boolean(orgSlug),
    staleTime: PROGRAM_STALE_MS,
    retry: (count, error) => !(error instanceof AgentModeError) && count < 1,
  })
  return {
    program: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? reasonFor(query.error, viewing) : null,
  }
}

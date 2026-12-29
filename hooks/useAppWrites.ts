'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  decideAppWrite,
  listAppWrites,
  type AppWrite,
  type AppWriteDecision,
} from '@/lib/api/agent-mode-app-writes'
import { queryKeys } from '@/lib/query-keys'

/** The Agent proposes a change during a chat turn, so the list is read again this often. */
const REFRESH_MS = 6_000

export interface AppWritesState {
  /** Changes waiting for the owner. */
  pending: AppWrite[]
  /** The latest decided changes, newest first. */
  decided: AppWrite[]
  decide: (writeId: number, decision: AppWriteDecision) => void
  /** The change being approved or rejected right now. */
  busyId: number | null
  /** Why the last decision was refused, in words safe to show; null when it was not. */
  error: string | null
}

/** A brand's proposed app changes, and approving or rejecting one. */
export function useAppWrites(orgSlug: string): AppWritesState {
  const queryClient = useQueryClient()
  const key = queryKeys.agentMode.appWrites(orgSlug)
  const list = useQuery({
    queryKey: key,
    queryFn: () => listAppWrites(orgSlug),
    enabled: Boolean(orgSlug),
    retry: false,
    refetchInterval: REFRESH_MS,
  })
  const decision = useMutation({
    mutationFn: (input: { writeId: number; decision: AppWriteDecision }) =>
      decideAppWrite({ orgSlug, ...input }),
    retry: false,
    onSettled: () => void queryClient.invalidateQueries({ queryKey: key }),
  })
  const writes = list.data ?? []
  return {
    pending: writes.filter(write => write.status === 'pending'),
    decided: writes.filter(write => write.status !== 'pending'),
    decide: (writeId, choice) => decision.mutate({ writeId, decision: choice }),
    busyId: decision.isPending ? (decision.variables?.writeId ?? null) : null,
    error: decision.error ? decision.error.message : null,
  }
}

'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  acceptMemory,
  addMemory,
  deleteMemory,
  listMemories,
  type AgentMemories,
  type NewMemory,
} from '@/lib/api/agent-mode-memory'
import { queryKeys } from '@/lib/query-keys'

const EMPTY: AgentMemories = { memories: [], suggestions: [], limit: 0 }

interface AgentMemoryState extends AgentMemories {
  loading: boolean
  /** Why the last add or delete failed, in words safe to show; null when it worked. */
  error: string | null
  saving: boolean
  add: (note: NewMemory, onSaved: () => void) => void
  /** Deletes a kept note, or dismisses a suggestion. */
  remove: (memoryId: number) => void
  /** Keeps a suggested note, so the Agent follows it. */
  accept: (memoryId: number) => void
}

/** The brand's agent memory, loaded only while its menu is open. */
export function useAgentMemory(orgSlug: string, enabled: boolean): AgentMemoryState {
  const queryClient = useQueryClient()
  const queryKey = queryKeys.agentMode.memories(orgSlug)
  // The brain map shows the notes too, so it is read again after a change.
  const brainKey = queryKeys.agentMode.brain(orgSlug)
  const query = useQuery({ queryKey, queryFn: () => listMemories(orgSlug), enabled })
  const store = (data: AgentMemories): void => {
    queryClient.setQueryData(queryKey, data)
    void queryClient.invalidateQueries({ queryKey: brainKey })
  }
  const adding = useMutation({
    mutationFn: (note: NewMemory) => addMemory(orgSlug, note),
    onSuccess: store,
  })
  const accepting = useMutation({
    mutationFn: (memoryId: number) => acceptMemory(orgSlug, memoryId),
    onSuccess: store,
  })
  const removing = useMutation({
    mutationFn: (memoryId: number) => deleteMemory(orgSlug, memoryId),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey })
      void queryClient.invalidateQueries({ queryKey: brainKey })
    },
  })
  const failed = adding.error ?? accepting.error ?? removing.error ?? query.error
  return {
    ...(query.data ?? EMPTY),
    loading: query.isLoading,
    error: failed ? failed.message : null,
    saving: adding.isPending,
    add: (note, onSaved) => adding.mutate(note, { onSuccess: onSaved }),
    remove: memoryId => removing.mutate(memoryId),
    accept: memoryId => accepting.mutate(memoryId),
  }
}

'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  addMemory,
  deleteMemory,
  listMemories,
  type AgentMemories,
} from '@/lib/api/agent-mode-memory'
import { queryKeys } from '@/lib/query-keys'

const EMPTY: AgentMemories = { memories: [], limit: 0 }

interface AgentMemoryState extends AgentMemories {
  loading: boolean
  /** Why the last add or delete failed, in words safe to show; null when it worked. */
  error: string | null
  saving: boolean
  add: (text: string, onSaved: () => void) => void
  remove: (memoryId: number) => void
}

/** The brand's agent memory, loaded only while its menu is open. */
export function useAgentMemory(orgSlug: string, enabled: boolean): AgentMemoryState {
  const queryClient = useQueryClient()
  const queryKey = queryKeys.agentMode.memories(orgSlug)
  const query = useQuery({ queryKey, queryFn: () => listMemories(orgSlug), enabled })
  const adding = useMutation({
    mutationFn: (text: string) => addMemory(orgSlug, text),
    onSuccess: data => queryClient.setQueryData(queryKey, data),
  })
  const removing = useMutation({
    mutationFn: (memoryId: number) => deleteMemory(orgSlug, memoryId),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
  const failed = adding.error ?? removing.error ?? (query.error ? query.error : null)
  return {
    ...(query.data ?? EMPTY),
    loading: query.isLoading,
    error: failed ? failed.message : null,
    saving: adding.isPending,
    add: (text, onSaved) => adding.mutate(text, { onSuccess: onSaved }),
    remove: memoryId => removing.mutate(memoryId),
  }
}

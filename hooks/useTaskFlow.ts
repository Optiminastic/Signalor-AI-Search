'use client'

import { useQuery } from '@tanstack/react-query'

import { loadErrorMessage } from '@/features/catalyst/agent-approvals'
import { getTaskFlow, type TaskFlow } from '@/lib/api/agent-mode-task-flow'
import { queryKeys } from '@/lib/query-keys'

/** While the agent works on the task, look again this often. */
const WORKING_REFRESH_MS = 4_000

export interface TaskFlowState {
  flow: TaskFlow | null
  isLoading: boolean
  error: string | null
}

/** One task's flow, refreshed while the agent is working on it. */
export function useTaskFlow(orgSlug: string, taskId: number | null): TaskFlowState {
  const query = useQuery({
    queryKey: queryKeys.agentMode.taskFlow(orgSlug, taskId ?? 0),
    queryFn: () => getTaskFlow(orgSlug, taskId ?? 0),
    enabled: Boolean(orgSlug) && taskId !== null,
    refetchInterval: q => (q.state.data?.working ? WORKING_REFRESH_MS : false),
  })
  return {
    flow: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? loadErrorMessage(query.error) : null,
  }
}

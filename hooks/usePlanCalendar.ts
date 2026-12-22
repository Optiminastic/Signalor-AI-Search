'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { loadErrorMessage } from '@/features/catalyst/agent-approvals'
import { setPlanTaskStatus, type PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import { getPlanCalendar, type PlanCalendar } from '@/lib/api/agent-mode-calendar'
import { AgentModeError } from '@/lib/api/agent-mode-request'
import { listRoutines } from '@/lib/api/agent-mode-runs'
import { queryKeys } from '@/lib/query-keys'

/** While the agent works on any task, look again this often. */
const WORKING_REFRESH_MS = 5_000

export interface PlanCalendarState {
  plan: PlanCalendar | null
  isLoading: boolean
  /** A readable reason the plan couldn't load or a change failed; null when all is well. */
  error: string | null
  /** The brand's Growth Agent hasn't started yet (no program), so there's no plan to show. */
  notStarted: boolean
  setStatus: (taskId: number, status: PlanTaskChoice) => void
  busyTaskId: number | null
}

/** The Growth Agent's month plan for the Calendar page, plus skipping or restoring a task. */
export function usePlanCalendar(orgSlug: string): PlanCalendarState {
  const queryClient = useQueryClient()
  const key = queryKeys.agentMode.planCalendar(orgSlug)
  const plan = useQuery({
    queryKey: key,
    queryFn: () => getPlanCalendar(orgSlug),
    enabled: Boolean(orgSlug),
    // Keep "working now" current while the agent is busy on any task.
    refetchInterval: q => (q.state.data?.tasks.some(t => t.working) ? WORKING_REFRESH_MS : false),
  })
  const change = useMutation({
    mutationFn: (input: { taskId: number; status: PlanTaskChoice }) =>
      setPlanTaskStatus(orgSlug, input.taskId, input.status),
    retry: false,
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: key })
      // An open flow panel shows the same task.
      void queryClient.invalidateQueries({ queryKey: ['agent-mode', orgSlug, 'task-flow'] })
      // Agent mode reads the same plan; keep its Articles tab in step.
      void queryClient.invalidateQueries({ queryKey: queryKeys.agentMode.planActions(orgSlug) })
    },
  })
  // No program yet answers 404: not an error, the agent simply hasn't started.
  const notStarted = plan.error instanceof AgentModeError && plan.error.status === 404
  const failed = change.error ?? (notStarted ? null : plan.error)
  return {
    plan: plan.data ?? null,
    isLoading: plan.isLoading,
    error: failed ? loadErrorMessage(failed) : null,
    notStarted,
    setStatus: (taskId, status) => change.mutate({ taskId, status }),
    busyTaskId: change.isPending ? (change.variables?.taskId ?? null) : null,
  }
}

const NO_ROUTINES: { title: string; weekday: number }[] = []

/** The agent's recurring routines that are switched on, for their weekday on the Calendar. */
export function useCalendarRoutines(orgSlug: string): { title: string; weekday: number }[] {
  const query = useQuery({
    queryKey: queryKeys.agentMode.routines(orgSlug),
    queryFn: () => listRoutines(orgSlug),
    enabled: Boolean(orgSlug),
    select: rows => rows.filter(r => r.enabled).map(r => ({ title: r.title, weekday: r.weekday })),
  })
  return query.data ?? NO_ROUTINES
}

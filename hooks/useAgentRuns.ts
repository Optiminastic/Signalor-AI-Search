'use client'

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from '@tanstack/react-query'

import { loadErrorMessage } from '@/features/catalyst/agent-approvals'
import { anyActive, isActive } from '@/features/catalyst/agent-runs'
import {
  createRoutine,
  deleteRoutine,
  getRun,
  listRoutines,
  listRuns,
  startRun,
  updateRoutine,
  type AgentRoutine,
  type AgentRun,
  type AgentRunDetail,
  type NewRoutine,
  type RoutineChange,
} from '@/lib/api/agent-mode-runs'
import { queryKeys } from '@/lib/query-keys'

interface RoutineUpdate {
  key: string
  change: RoutineChange
}

/** While a run is working, look again this often (a run takes about a minute). */
const ACTIVE_REFRESH_MS = 4_000

export interface AgentRuns {
  runs: AgentRun[]
  routines: AgentRoutine[]
  isLoading: boolean
  loadError: string | null
  start: (routineKey: string) => void
  starting: boolean
  startError: string | null
  changeRoutine: (key: string, change: RoutineChange) => void
  savingRoutine: string | null
  /** Makes a routine in the owner's own words; `onSaved` runs once the server has it. */
  createRoutine: (routine: NewRoutine, onSaved: () => void) => void
  creating: boolean
  createError: string | null
  /** Deletes one of the owner's own routines. */
  deleteRoutine: (key: string) => void
}

function useRunMutations(orgSlug: string): {
  start: UseMutationResult<AgentRun, Error, string>
  change: UseMutationResult<AgentRoutine, Error, RoutineUpdate>
  create: UseMutationResult<AgentRoutine, Error, NewRoutine>
  remove: UseMutationResult<void, Error, string>
} {
  const queryClient = useQueryClient()
  const refresh = (): void => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.agentMode.runs(orgSlug) })
    void queryClient.invalidateQueries({ queryKey: queryKeys.agentMode.routines(orgSlug) })
  }
  const start = useMutation({
    mutationFn: (routineKey: string) => startRun(orgSlug, routineKey),
    retry: false,
    onSettled: refresh,
  })
  const change = useMutation({
    mutationFn: (input: RoutineUpdate) => updateRoutine(orgSlug, input.key, input.change),
    retry: false,
    onSettled: refresh,
  })
  const create = useMutation({
    mutationFn: (routine: NewRoutine) => createRoutine(orgSlug, routine),
    retry: false,
    onSettled: refresh,
  })
  const remove = useMutation({
    mutationFn: (key: string) => deleteRoutine(orgSlug, key),
    retry: false,
    onSettled: refresh,
  })
  return { start, change, create, remove }
}

/** The brand's agent runs and routines, starting a run now, and changing a routine. */
export function useAgentRuns(orgSlug: string): AgentRuns {
  const runs = useQuery({
    queryKey: queryKeys.agentMode.runs(orgSlug),
    queryFn: () => listRuns(orgSlug),
    enabled: Boolean(orgSlug),
    refetchInterval: q => (anyActive(q.state.data ?? []) ? ACTIVE_REFRESH_MS : false),
  })
  const routines = useQuery({
    queryKey: queryKeys.agentMode.routines(orgSlug),
    queryFn: () => listRoutines(orgSlug),
    enabled: Boolean(orgSlug),
  })
  const { start, change, create, remove } = useRunMutations(orgSlug)
  const loadFailure = runs.error ?? routines.error
  return {
    runs: runs.data ?? [],
    routines: routines.data ?? [],
    isLoading: runs.isLoading || routines.isLoading,
    loadError: loadFailure ? loadErrorMessage(loadFailure) : null,
    start: key => start.mutate(key),
    starting: start.isPending,
    startError: start.error ? loadErrorMessage(start.error) : null,
    changeRoutine: (key, routineChange) => change.mutate({ key, change: routineChange }),
    savingRoutine: change.isPending ? (change.variables?.key ?? null) : null,
    createRoutine: (routine, onSaved) => create.mutate(routine, { onSuccess: onSaved }),
    creating: create.isPending,
    createError: create.error ? create.error.message : null,
    deleteRoutine: key => remove.mutate(key),
  }
}

export interface AgentRunSteps {
  run: AgentRunDetail | null
  isLoading: boolean
  loadError: string | null
}

/** One run with its steps, loaded when the owner opens it; refreshed while it works. */
export function useAgentRunDetail(orgSlug: string, runId: number | null): AgentRunSteps {
  const query = useQuery({
    queryKey: queryKeys.agentMode.run(orgSlug, runId ?? 0),
    queryFn: () => getRun(orgSlug, runId ?? 0),
    enabled: Boolean(orgSlug) && runId !== null,
    refetchInterval: q =>
      q.state.data && isActive(q.state.data.status) ? ACTIVE_REFRESH_MS : false,
  })
  return {
    run: query.data ?? null,
    isLoading: query.isLoading,
    loadError: query.error ? loadErrorMessage(query.error) : null,
  }
}

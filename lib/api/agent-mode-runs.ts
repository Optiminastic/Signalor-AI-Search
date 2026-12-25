import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * Agent runs and routines: what the Growth Agent did on its own.
 * Backed by `/api/growth/programs/<org>/runs/` and `/routines/` (be/apps/growth_agent/views_runs.py).
 */

const runStatusSchema = z.enum([
  'queued',
  'running',
  'succeeded',
  'failed',
  'stopped',
  'needs_review',
])
export type RunStatus = z.infer<typeof runStatusSchema>

const rawRun = z.object({
  id: z.number(),
  routine_key: z.string(),
  routine_title: z.string(),
  trigger: z.enum(['schedule', 'manual']).catch('schedule'),
  status: runStatusSchema,
  stop_reason: z.string().catch(''),
  summary: z.string().catch(''),
  steps: z.number().catch(0),
  // DRF sends decimals as strings.
  cost_usd: z.coerce.number().catch(0),
  changed_task_ids: z.array(z.number()).catch([]),
  error: z.string().catch(''),
  created_at: z.string(),
  started_at: z.string().nullable().catch(null),
  finished_at: z.string().nullable().catch(null),
})

type RawRun = z.infer<typeof rawRun>

/** One run, as the screens use it. */
export interface AgentRun {
  id: number
  routineKey: string
  routineTitle: string
  trigger: 'schedule' | 'manual'
  status: RunStatus
  stopReason: string
  summary: string
  steps: number
  costUsd: number
  addedTaskIds: number[]
  error: string
  createdAt: string
  startedAt: string | null
  finishedAt: string | null
}

function toRun(r: RawRun): AgentRun {
  return {
    id: r.id,
    routineKey: r.routine_key,
    routineTitle: r.routine_title,
    trigger: r.trigger,
    status: r.status,
    stopReason: r.stop_reason,
    summary: r.summary,
    steps: r.steps,
    costUsd: r.cost_usd,
    addedTaskIds: r.changed_task_ids,
    error: r.error,
    createdAt: r.created_at,
    startedAt: r.started_at,
    finishedAt: r.finished_at,
  }
}

const runSchema = rawRun.transform(toRun)

const stepSchema = z
  .object({
    index: z.number(),
    tool: z.string(),
    kind: z.string().catch(''),
    arguments: z.record(z.unknown()).catch({}),
    verdict: z.enum(['ran', 'failed', 'refused']),
    failure: z.string().catch(''),
    result_preview: z.string().catch(''),
    duration_ms: z.number().catch(0),
  })
  .transform(s => ({
    index: s.index,
    tool: s.tool,
    kind: s.kind,
    arguments: s.arguments,
    verdict: s.verdict,
    failure: s.failure,
    resultPreview: s.result_preview,
    durationMs: s.duration_ms,
  }))

export type AgentRunStep = z.infer<typeof stepSchema>

const routineSchema = z
  .object({
    key: z.string(),
    title: z.string(),
    enabled: z.boolean(),
    weekday: z.number().int().min(0).max(6),
    last_run_on: z.string().nullable().catch(null),
    custom: z.boolean().catch(false),
    instruction: z.string().catch(''),
    can_plan: z.boolean().catch(false),
  })
  .transform(r => ({
    key: r.key,
    title: r.title,
    enabled: r.enabled,
    weekday: r.weekday,
    lastRunOn: r.last_run_on,
    /** True for a routine the owner wrote; built-in routines can only be switched off. */
    custom: r.custom,
    /** What the owner asked for, in their own words; empty for a built-in routine. */
    instruction: r.instruction,
    /** Whether it may add tasks to the plan; otherwise it only reports. */
    canPlan: r.can_plan,
  }))

export type AgentRoutine = z.infer<typeof routineSchema>

const listEnvelope = z.object({ runs: z.array(runSchema) })
const runEnvelope = z.object({ run: runSchema })
const detailEnvelope = z.object({
  run: rawRun
    .extend({ step_rows: z.array(stepSchema) })
    .transform(r => ({ ...toRun(r), stepRows: r.step_rows })),
})
const routinesEnvelope = z.object({ routines: z.array(routineSchema) })
const routineEnvelope = z.object({ routine: routineSchema })

/** The latest runs, newest first (the backend's first page). */
export async function listRuns(orgSlug: string): Promise<AgentRun[]> {
  return (await agentModeRequest(programPath(orgSlug, 'runs'), listEnvelope)).runs
}

export type AgentRunDetail = z.infer<typeof detailEnvelope>['run']

/** One run with every step it took. */
export async function getRun(orgSlug: string, runId: number): Promise<AgentRunDetail> {
  return (await agentModeRequest(programPath(orgSlug, 'runs', String(runId)), detailEnvelope)).run
}

/** Start a routine now. The backend refuses (409) while another run is active. */
export async function startRun(orgSlug: string, routine: string): Promise<AgentRun> {
  const body = { routine }
  return (
    await agentModeRequest(programPath(orgSlug, 'runs'), runEnvelope, { method: 'POST', body })
  ).run
}

export async function listRoutines(orgSlug: string): Promise<AgentRoutine[]> {
  return (await agentModeRequest(programPath(orgSlug, 'routines'), routinesEnvelope)).routines
}

export interface RoutineChange {
  enabled?: boolean
  weekday?: number
}

export async function updateRoutine(
  orgSlug: string,
  key: string,
  change: RoutineChange,
): Promise<AgentRoutine> {
  const path = programPath(orgSlug, 'routines', key)
  return (await agentModeRequest(path, routineEnvelope, { method: 'PATCH', body: change })).routine
}

/** A routine in the owner's own words. What it may do is fixed by the server, not by the text. */
export interface NewRoutine {
  title: string
  instruction: string
  weekday: number
  canPlan: boolean
}

export const ROUTINE_TITLE_CHARS = 80
export const ROUTINE_INSTRUCTION_CHARS = 600

export async function createRoutine(orgSlug: string, routine: NewRoutine): Promise<AgentRoutine> {
  const { canPlan, ...rest } = routine
  const options = { method: 'POST' as const, body: { ...rest, can_plan: canPlan } }
  return (await agentModeRequest(programPath(orgSlug, 'routines'), routineEnvelope, options))
    .routine
}

/** Deletes one of the owner's own routines. */
export async function deleteRoutine(orgSlug: string, key: string): Promise<void> {
  await agentModeRequest(programPath(orgSlug, 'routines', key), z.unknown(), { method: 'DELETE' })
}

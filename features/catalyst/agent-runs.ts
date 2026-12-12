import { humanizeTool, toolLabel } from '@/features/catalyst/agent-tool-labels'
import type { AgentRun, AgentRunStep, RunStatus } from '@/lib/api/agent-mode-runs'

/**
 * The Runs tab's pure view model: how a run, its status and each of its steps
 * read for the owner. No React and no fetching, so it is unit tested.
 */

export type RunTone = 'neutral' | 'progress' | 'success' | 'attention' | 'danger'

export const RUN_STATUS: Record<RunStatus, { label: string; tone: RunTone }> = {
  queued: { label: 'Starting', tone: 'progress' },
  running: { label: 'Working', tone: 'progress' },
  succeeded: { label: 'Done', tone: 'success' },
  stopped: { label: 'Stopped at a limit', tone: 'attention' },
  needs_review: { label: 'Needs review', tone: 'attention' },
  failed: { label: 'Failed', tone: 'danger' },
}

const ACTIVE: ReadonlySet<RunStatus> = new Set<RunStatus>(['queued', 'running'])

export function isActive(status: RunStatus): boolean {
  return ACTIVE.has(status)
}

export function anyActive(runs: AgentRun[]): boolean {
  return runs.some(r => isActive(r.status))
}

/** Why a run ended, in plain words. Empty when it simply finished. */
const STOP_REASONS: Record<string, string> = {
  steps: 'It reached its step limit before finishing.',
  cost: 'It reached its spending limit before finishing.',
  time: 'It ran out of time before finishing.',
  refusals: 'It kept asking for tools it isn’t allowed to use, so it was stopped.',
  model_error: 'The AI model didn’t answer. Nothing was changed after that point.',
  stale: 'The worker running it stopped unexpectedly.',
}

export function stopReasonText(run: AgentRun): string {
  return STOP_REASONS[run.stopReason] ?? ''
}

/** The one-line result shown on a run's row. */
export function runHeadline(run: AgentRun): string {
  const added = run.addedTaskIds.length
  if (isActive(run.status)) return 'Reading your latest signals…'
  if (run.status === 'failed') return run.error || 'The run failed before it finished.'
  if (run.status === 'needs_review') return 'A change it reported couldn’t be confirmed.'
  if (added === 0) return 'No new tasks needed this time.'
  return `Added ${String(added)} task${added === 1 ? '' : 's'} to your calendar.`
}

function argument(step: AgentRunStep, key: string): string {
  const value = step.arguments[key]
  return typeof value === 'string' ? value : ''
}

/** One step, in plain words: what the agent did, and the outcome when it didn't work. */
export function stepSentence(step: AgentRunStep): string {
  const label = toolLabel(step.tool)
  const title = step.tool === 'add_calendar_task' ? argument(step, 'title') : ''
  const action = title ? `${label}: ${title}` : label
  if (step.verdict === 'refused') return `Not allowed: ${humanizeTool(step.tool).toLowerCase()}`
  if (step.verdict === 'failed') return `${action} (refused: ${failureText(step)})`
  return action
}

/** The message a failed step got back, read from its stored result. */
export function failureText(step: AgentRunStep): string {
  try {
    const parsed: unknown = JSON.parse(step.resultPreview)
    if (parsed && typeof parsed === 'object' && 'error' in parsed) {
      const { error } = parsed as { error: unknown }
      if (typeof error === 'string' && error) return error
    }
  } catch {
    // A preview can be cut mid-JSON; fall back to the failure kind.
  }
  return step.failure.replace(/_/g, ' ') || 'unknown reason'
}

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const

const CENT = 0.01

export function formatCost(usd: number): string {
  if (usd <= 0) return '$0'
  if (usd < CENT) return '<$0.01'
  return `$${usd.toFixed(2)}`
}

/** "12 Dec, 09:14" in the viewer's own time. */
export function formatWhen(iso: string, locale = 'en-GB'): string {
  return new Date(iso).toLocaleString(locale, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

import { toolLabel } from '@/features/catalyst/agent-tool-labels'

/** The words above an agent reply: how long it thought, and what it used. Pure. */

const SECOND_MS = 1000
const MINUTE_S = 60

export function thoughtFor(durationMs: number | null): string {
  if (durationMs === null) return ''
  const seconds = Math.max(1, Math.round(durationMs / SECOND_MS))
  if (seconds < MINUTE_S) return `Thought for ${String(seconds)}s`
  const minutes = Math.floor(seconds / MINUTE_S)
  return `Thought for ${String(minutes)}m ${String(seconds % MINUTE_S)}s`
}

/** "Used 4 tools · scanned 1,240 citations" (the first headline a tool gave, if any). */
export function usedTools(count: number, stats: string[] = []): string {
  const used = `Used ${String(count)} tool${count === 1 ? '' : 's'}`
  return stats[0] ? `${used} · ${stats[0]}` : used
}

/** What the agent is doing right now, from its latest step. */
export function workingOn(steps: { tool: string }[]): string {
  const last = steps[steps.length - 1]
  return last ? `${toolLabel(last.tool)}…` : 'Thinking…'
}

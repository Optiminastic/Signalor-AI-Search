import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * Changes the Agent proposes in a brand's connected apps (Notion, Google Docs, ...).
 * Nothing is written until the owner approves the exact change.
 * Backed by `/api/growth/programs/<org>/app-writes/` (be/apps/growth_agent/views_connectors.py).
 */

const STATUSES = ['pending', 'running', 'done', 'failed', 'unknown', 'rejected'] as const

const writeSchema = z
  .object({
    id: z.number(),
    toolkit: z.string(),
    action: z.string(),
    action_name: z.string().catch(''),
    arguments: z.record(z.unknown()).catch({}),
    summary: z.string(),
    status: z.enum(STATUSES),
    result_preview: z.string().catch(''),
    error: z.string().catch(''),
    created_at: z.string(),
    decided_at: z.string().nullable().catch(null),
  })
  .transform(w => ({
    id: w.id,
    /** The app's key, e.g. "notion". */
    toolkit: w.toolkit,
    action: w.action,
    actionName: w.action_name,
    /** Exactly what will be sent to the app. */
    arguments: w.arguments,
    /** The Agent's one-line description of the change. */
    summary: w.summary,
    status: w.status,
    resultPreview: w.result_preview,
    error: w.error,
    createdAt: w.created_at,
    decidedAt: w.decided_at,
  }))

export type AppWrite = z.infer<typeof writeSchema>
export type AppWriteStatus = AppWrite['status']
export type AppWriteDecision = 'approve' | 'reject'

const listEnvelope = z.object({ writes: z.array(writeSchema) })
const oneEnvelope = z.object({ write: writeSchema })

/** What waits for the owner first, then the latest decided changes. */
export async function listAppWrites(orgSlug: string): Promise<AppWrite[]> {
  return (await agentModeRequest(programPath(orgSlug, 'app-writes'), listEnvelope)).writes
}

interface Decide {
  orgSlug: string
  writeId: number
  decision: AppWriteDecision
}

/** Approve (the change is written once) or reject (it never runs). Owner only. */
export async function decideAppWrite({ orgSlug, writeId, decision }: Decide): Promise<AppWrite> {
  const path = programPath(orgSlug, 'app-writes', String(writeId), decision)
  return (await agentModeRequest(path, oneEnvelope, { method: 'POST' })).write
}

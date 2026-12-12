import { z } from 'zod'

import { activityEntrySchema } from '@/lib/api/agent-mode-activity'
import { timelineEntrySchema } from '@/lib/api/agent-mode-approvals'
import { calendarTaskSchema } from '@/lib/api/agent-mode-calendar'
import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * One task's flow for the Calendar: its stage, whether the agent is working on it,
 * the draft's history and the agent's log. Backed by `GET .../tasks/<id>/flow/`.
 */

const stageSchema = z.object({
  key: z.enum(['planned', 'drafting', 'review', 'sending', 'done']),
  label: z.string(),
  state: z.enum(['done', 'current', 'upcoming', 'failed']),
})

export type FlowStage = z.infer<typeof stageSchema>

const flowSchema = z.object({
  working: z.boolean(),
  stage: stageSchema.shape.key,
  note: z.string().catch(''),
  /** What the owner can do next; `none` when nothing is needed from them. */
  next_step: z
    .object({ key: z.string(), label: z.string() })
    .catch({ key: 'none', label: 'Nothing needed from you' }),
  stages: z.array(stageSchema),
  /** For a website fix: the pages or crawlers it covers. */
  items: z.array(z.string()).catch([]),
  action: z
    .object({
      id: z.string(),
      kind: z.string(),
      state: z.string(),
      timeline: z.array(timelineEntrySchema),
    })
    .nullable(),
  log: z.array(activityEntrySchema),
  task: calendarTaskSchema,
})

export type TaskFlow = z.infer<typeof flowSchema>

export async function getTaskFlow(orgSlug: string, taskId: number): Promise<TaskFlow> {
  return agentModeRequest(programPath(orgSlug, 'tasks', String(taskId), 'flow'), flowSchema)
}

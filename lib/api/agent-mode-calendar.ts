import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * The Growth Agent's month plan as a calendar: the plan's dates and every task
 * on its day. Backed by `GET /api/growth/programs/<org>/plan/` (the same endpoint
 * Agent mode reads), so the calendar always shows exactly what the agent will do.
 */

export const calendarTaskSchema = z
  .object({
    id: z.number(),
    title: z.string(),
    status: z.string(),
    channel: z.string().catch(''),
    tactic: z.string().catch(''),
    target: z.string().catch(''),
    target_url: z.string().catch(''),
    rationale: z.string().catch(''),
    scheduled_for: z.string(),
    week: z.number().catch(1),
    // True while the agent is busy on it right now (drafting, queued to draft, or sending).
    working: z.boolean().catch(false),
  })
  .transform(t => ({
    id: t.id,
    title: t.title,
    status: t.status,
    channel: t.channel,
    tactic: t.tactic,
    target: t.target,
    targetUrl: t.target_url,
    rationale: t.rationale,
    /** ISO date (YYYY-MM-DD). */
    scheduledFor: t.scheduled_for,
    week: t.week,
    working: t.working,
  }))

export type CalendarTask = z.infer<typeof calendarTaskSchema>

const calendarSchema = z
  .object({
    starts_on: z.string(),
    ends_on: z.string(),
    tasks: z.array(calendarTaskSchema),
  })
  .transform(p => ({ startsOn: p.starts_on, endsOn: p.ends_on, tasks: p.tasks }))

export type PlanCalendar = z.infer<typeof calendarSchema>

const envelope = z.object({ plan: calendarSchema.nullable() })

/** The active month plan, or null when the brand has none open right now. */
export async function getPlanCalendar(orgSlug: string): Promise<PlanCalendar | null> {
  return (await agentModeRequest(programPath(orgSlug, 'plan'), envelope)).plan
}

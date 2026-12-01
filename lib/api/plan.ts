import { z } from 'zod'

import type { Deliverable } from '@/features/catalyst/plan/plan-types'

import { apiGet, apiPost } from './client'

const deliverableSchema = z.object({
  id: z.number(),
  title: z.string(),
  pillar: z.enum(['technical', 'content', 'schema', 'off_page']),
  owner: z.enum(['agency', 'client_dev', 'client_content']),
  status: z.enum(['ready_to_share', 'awaiting_client', 'live_tracking', 'impact_verified']),
  shared_at: z.string().nullable(),
  live_at: z.string().nullable(),
  impact_points: z.number().nullable(),
  agency_responsibility: z.string().default(''),
  client_responsibility: z.string().default(''),
})

const planSchema = z.object({
  actions_ready: z.boolean().optional().default(true),
  awaiting_client: z.number(),
  deliverables: z.array(deliverableSchema),
})

type ApiDeliverable = z.infer<typeof deliverableSchema>

function toDeliverable(d: ApiDeliverable): Deliverable {
  return {
    id: String(d.id),
    title: d.title,
    pillar: d.pillar,
    owner: d.owner,
    status: d.status,
    sharedAt: d.shared_at,
    liveAt: d.live_at,
    impactPoints: d.impact_points,
    agencyResponsibility: d.agency_responsibility,
    clientResponsibility: d.client_responsibility,
  }
}

export interface PlanData {
  /** False while the analysis is still building its Actions (the plan follows them). */
  actionsReady: boolean
  deliverables: Deliverable[]
}

/** GET runs/s/<slug>/plan/ - the brand's deliverables, built from its real Actions. */
export async function getPlanData(slug: string): Promise<PlanData> {
  const data = planSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/plan/`))
  return { actionsReady: data.actions_ready, deliverables: data.deliverables.map(toDeliverable) }
}

export async function getPlan(slug: string): Promise<Deliverable[]> {
  return (await getPlanData(slug)).deliverables
}

/** POST .../plan/deliverables/<id>/share/ - mark shared with the client (idempotent). */
export async function sharePlanDeliverable(slug: string, id: string): Promise<void> {
  await apiPost<unknown>(`/api/analyzer/runs/s/${slug}/plan/deliverables/${id}/share/`, {})
}

/** POST .../plan/deliverables/<id>/verify/ - re-check its Actions on the live site. */
export async function verifyPlanDeliverable(slug: string, id: string): Promise<void> {
  await apiPost<unknown>(`/api/analyzer/runs/s/${slug}/plan/deliverables/${id}/verify/`, {})
}

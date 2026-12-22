import { z } from 'zod'

import type { Deliverable, Owner, Pillar } from '@/features/catalyst/plan/plan-types'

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

export interface NewPlanDeliverable {
  title: string
  pillar: Pillar
  owner: Owner
  /** Set when it was already handed to the client (an imported row). */
  sharedAt: string | null
}

const createdSchema = z.object({
  created: z.array(deliverableSchema),
  skipped: z.array(z.string()),
})

export interface CreatedDeliverables {
  created: Deliverable[]
  /** Titles already in the plan, so not added again. */
  skipped: string[]
}

/** POST .../plan/deliverables/ - save deliverables planned by hand (Add, Import, Master SOW). */
export async function createPlanDeliverables(
  slug: string,
  items: NewPlanDeliverable[],
): Promise<CreatedDeliverables> {
  const body = {
    deliverables: items.map(i => ({
      title: i.title,
      pillar: i.pillar,
      owner: i.owner,
      shared_at: i.sharedAt,
    })),
  }
  const data = createdSchema.parse(
    await apiPost<unknown>(`/api/analyzer/runs/s/${slug}/plan/deliverables/`, body),
  )
  return { created: data.created.map(toDeliverable), skipped: data.skipped }
}

/**
 * POST .../plan/deliverables/<id>/share/ - mark shared with the client (idempotent). The
 * client is told by email at `clientEmail` (when given) and in the brand's Slack channel.
 */
export async function sharePlanDeliverable(
  slug: string,
  id: string,
  clientEmail = '',
): Promise<void> {
  await apiPost<unknown>(`/api/analyzer/runs/s/${slug}/plan/deliverables/${id}/share/`, {
    client_email: clientEmail,
  })
}

/** POST .../plan/deliverables/<id>/verify/ - re-check its Actions on the live site. */
export async function verifyPlanDeliverable(slug: string, id: string): Promise<void> {
  await apiPost<unknown>(`/api/analyzer/runs/s/${slug}/plan/deliverables/${id}/verify/`, {})
}

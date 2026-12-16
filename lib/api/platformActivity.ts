import { z } from 'zod'

import { apiGet } from '@/lib/api/client'
import { authHeaders } from '@/lib/api/organizations'
import type { Paging } from '@/lib/api/paging'

/**
 * Staff activity feed: `GET /api/analyzer/platform/activity/`. Sign-ups, onboarded
 * brands and analyses across every customer, newest first. Platform viewers only;
 * always sent as the signed-in staff member, never as a viewed customer.
 */
const activityBrandSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string().nullable().optional(),
  owner_email: z.string(),
})

const activityEventSchema = z.object({
  kind: z.enum(['signup', 'brand', 'analysis_running', 'analysis_done', 'analysis_failed']),
  at: z.string(),
  email: z.string(),
  brand: activityBrandSchema.nullable(),
})

const activitySchema = z.object({
  events: z.array(activityEventSchema),
  page: z.number().optional(),
  page_size: z.number().optional(),
  total: z.number().optional(),
})

export type ActivityEvent = z.infer<typeof activityEventSchema>
export type ActivityKind = ActivityEvent['kind']

export interface ActivityPage {
  events: ActivityEvent[]
  /** Events available to page through (capped by the backend). */
  total: number
}

/** The latest events; pass paging for one page of the full list. */
export async function getPlatformActivity(paging?: Paging): Promise<ActivityPage> {
  const query = paging ? `?page=${paging.page}&page_size=${paging.pageSize}` : ''
  const body = await apiGet<unknown>(`/api/analyzer/platform/activity/${query}`, {
    headers: await authHeaders(),
    ownAccount: true,
  })
  const parsed = activitySchema.parse(body)
  return { events: parsed.events, total: parsed.total ?? parsed.events.length }
}

import { z } from 'zod'

import { apiGet } from '@/lib/api/client'
import { authHeaders } from '@/lib/api/organizations'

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

const activitySchema = z.object({ events: z.array(activityEventSchema) })

export type ActivityEvent = z.infer<typeof activityEventSchema>
export type ActivityKind = ActivityEvent['kind']

export async function getPlatformActivity(): Promise<ActivityEvent[]> {
  const body = await apiGet<unknown>('/api/analyzer/platform/activity/', {
    headers: await authHeaders(),
    ownAccount: true,
  })
  return activitySchema.parse(body).events
}

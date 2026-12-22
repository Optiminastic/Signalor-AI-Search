import { z } from 'zod'

import { apiGet } from './client'

export const notificationSchema = z.object({
  id: z.string(),
  kind: z.enum(['analysis_complete', 'analysis_failed', 'task_assigned']),
  title: z.string(),
  detail: z.string().default(''),
  /** ISO 8601 UTC. */
  at: z.string(),
  /** In-app path to open, e.g. /dashboard/<slug>; empty when there is nowhere to go. */
  path: z.string().default(''),
})
export type AppNotification = z.infer<typeof notificationSchema>

/** GET /api/analyzer/notifications/ → the signed-in user's newest notifications. */
export async function getNotifications(): Promise<AppNotification[]> {
  const data = z
    .object({ items: z.array(notificationSchema) })
    .parse(await apiGet<unknown>('/api/analyzer/notifications/'))
  return data.items
}

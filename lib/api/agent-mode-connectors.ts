import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * More apps for a brand (Webflow, Notion, Google Docs, ...), connected through
 * Composio. Backed by `/api/growth/programs/<org>/connectors/`.
 */

const appSchema = z
  .object({
    slug: z.string(),
    name: z.string(),
    connected: z.boolean(),
    status: z.string().nullable().catch(null),
    logo_url: z.string().catch(''),
  })
  .transform(a => ({
    slug: a.slug,
    name: a.name,
    connected: a.connected,
    /** The provider's word when a connection exists but is not live (e.g. EXPIRED). */
    status: a.status,
    logoUrl: a.logo_url,
  }))

export type MoreApp = z.infer<typeof appSchema>

const listSchema = z.object({ available: z.boolean(), apps: z.array(appSchema) })
const linkSchema = z.object({ url: z.string().url() })
const removedSchema = z.object({ removed: z.number() })

export type MoreApps = z.infer<typeof listSchema>

export async function listMoreApps(orgSlug: string): Promise<MoreApps> {
  return agentModeRequest(programPath(orgSlug, 'connectors'), listSchema)
}

/** The provider's sign-in page for this app; the owner returns to Integrations afterwards. */
export async function connectAppLink(orgSlug: string, app: string): Promise<string> {
  const path = programPath(orgSlug, 'connectors', encodeURIComponent(app), 'connect')
  return (await agentModeRequest(path, linkSchema, { method: 'POST' })).url
}

export async function disconnectApp(orgSlug: string, app: string): Promise<void> {
  const path = programPath(orgSlug, 'connectors', encodeURIComponent(app), 'disconnect')
  await agentModeRequest(path, removedSchema, { method: 'POST' })
}

import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'
import { getViewAsOwner } from '@/lib/view-as'

/** Agent mode: the brand's autonomous growth program (created on first use). */

const programSchema = z
  .object({
    brand: z.object({ slug: z.string(), name: z.string(), url: z.string() }),
    status: z.enum(['onboarding', 'active', 'paused', 'stopped']),
    publishing_platform: z.enum(['wordpress', 'github']).nullable(),
    gmail_sender: z.string().nullable(),
    uplift_target_points: z.number(),
    kill_switch: z.boolean(),
    // How the caller reaches this brand. Older backends don't send it: then it is the owner.
    access: z.enum(['owner', 'admin', 'viewer']).catch('owner'),
  })
  .transform(p => ({
    brandName: p.brand.name,
    status: p.status,
    publishingPlatform: p.publishing_platform,
    gmailSender: p.gmail_sender,
    upliftTargetPoints: p.uplift_target_points,
    killSwitch: p.kill_switch,
    access: p.access,
  }))

export type AgentProgram = z.infer<typeof programSchema>

/**
 * Creates the brand's program on first use (idempotent), returns it. Staff viewing a
 * customer only read it: nothing is ever created on a customer's behalf.
 */
export function ensureProgram(orgSlug: string): Promise<AgentProgram> {
  if (getViewAsOwner()) {
    return agentModeRequest(programPath(orgSlug), programSchema)
  }
  return agentModeRequest('programs', programSchema, {
    method: 'POST',
    body: { org_slug: orgSlug },
  })
}

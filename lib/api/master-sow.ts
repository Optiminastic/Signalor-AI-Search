import { z } from 'zod'

import type { SowEdits, SowTier } from '@/features/catalyst/plan/master-sow'

import { apiGet, apiPost } from './client'

const sowSchema = z.object({
  tier: z.enum(['starter', 'growth', 'enterprise']),
  edits: z.record(z.string(), z.object({ qty: z.string().optional(), sla: z.string().optional() })),
  /** False until someone on the brand saves it (then the defaults above apply). */
  saved: z.boolean(),
})
export type SavedSow = z.infer<typeof sowSchema>

const path = (slug: string): string => `/api/analyzer/runs/s/${slug}/plan/sow/`
const email = (value: string): string => value.toLowerCase().trim()

/** The brand's Master SOW tier and edits, shared by its whole team. */
export async function getMasterSow(slug: string, userEmail: string): Promise<SavedSow> {
  return sowSchema.parse(await apiGet<unknown>(path(slug), { params: { email: email(userEmail) } }))
}

export async function saveMasterSow(
  slug: string,
  userEmail: string,
  sow: { tier: SowTier; edits: SowEdits },
): Promise<SavedSow> {
  return sowSchema.parse(await apiPost<unknown>(path(slug), { email: email(userEmail), ...sow }))
}

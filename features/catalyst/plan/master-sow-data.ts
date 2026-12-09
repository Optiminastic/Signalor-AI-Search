/**
 * The universal SEO, AEO & GEO Master SOW template: 30 brand-agnostic activities
 * (Plan > Master SOW Sheet). Placeholders like [Brand] and [Priority URLs] are filled
 * in by the agency for each client before the sheet is shared.
 *
 * The rows live in master-sow.json (content, not code) and are checked against the
 * schema here, so a bad edit fails loudly instead of rendering a broken sheet.
 */
import { z } from 'zod'

import type { SowActivity } from '@/features/catalyst/plan/master-sow'

import rows from './master-sow.json'

const activitySchema = z.object({
  id: z.string().regex(/^[A-Z]+-\d{2}$/),
  type: z.string(),
  pillar: z.enum(['technical', 'schema', 'content', 'off_page', 'local', 'analytics']),
  scope: z.string(),
  activity: z.string(),
  qty: z.string(),
  sla: z.string(),
  week: z.string(),
  weeks: z.array(z.number().int().min(1).max(4)).min(1),
  phase: z.string(),
  owner: z.string(),
  cadence: z.string(),
  impactWindow: z.string(),
  verify: z.string(),
  local: z.boolean(),
}) satisfies z.ZodType<SowActivity>

export const MASTER_SOW: readonly SowActivity[] = z.array(activitySchema).parse(rows)

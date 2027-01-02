import { z } from 'zod'

import { apiGet } from './client'

/**
 * The Overview data a Site Audit analysis produced (ranking-be
 * `GET /api/analyzer/runs/s/<slug>/site-audit/`, docs/site-audit/PLAN.md).
 * `overview` is null for runs made by the legacy pipeline, so the Overview keeps
 * its previous data sources for those.
 */

const numOrNull = z.number().nullable().optional().default(null)

const kpisSchema = z.object({
  ai_visibility: numOrNull,
  share_of_voice: numOrNull,
  citation_share: numOrNull,
  sentiment: numOrNull,
})

const leaderSchema = z.object({
  name: z.string(),
  /** The brand's website, for its logo; empty when the Site Audit could not tell. */
  domain: z.string().nullable().optional().default(''),
  is_you: z.boolean(),
  visibility: z.number(),
  previous: numOrNull,
})

const engineSchema = z.object({
  engine: z.string(),
  visibility: z.number(),
  rank: z.number(),
  of: z.number(),
})

const promptRowSchema = z.object({
  prompt: z.string().nullable().optional().default(''),
  engines: z.record(z.string(), z.boolean()),
  visibility: z.number(),
  position: numOrNull,
})

const promptPerformanceSchema = z.object({
  top: z.array(promptRowSchema),
  /** Every prompt (older Site Audit runs may only have `top`). */
  rows: z.array(promptRowSchema).optional(),
})

const sourceSchema = z.object({
  domain: z.string(),
  count: z.number(),
  share: z.number(),
  change: numOrNull,
  status: z.enum(['new', 'increased', 'decreased', 'stable']),
  is_you: z.boolean(),
  is_competitor: z.boolean(),
})

const errorItemSchema = z.object({
  severity: z.enum(['critical', 'warning', 'notice']),
  text: z.string().nullable().optional().default(''),
  /** Pages the error is on; null when the crawler doesn't say. */
  pages: z.number().nullable().optional().catch(null),
})

const errorsSchema = z.object({
  pages_crawled: z.number(),
  counts: z.object({ critical: z.number(), warning: z.number(), notice: z.number() }),
  top: z.array(errorItemSchema),
  /** Every error, worst first (older analyses only have the top ones). */
  all: z.array(errorItemSchema).optional(),
  broken_links: z.number(),
  redirects: z.number(),
  security: z.number(),
})

/** The GEO pillars (content, schema, E-E-A-T, technical, entity, AI visibility), 0-100 each. */
const pillarSchema = z.object({
  key: z.string(),
  label: z.string(),
  score: numOrNull,
  weight: z.number().optional().default(0),
})

export const siteAuditOverviewSchema = z.object({
  signalor: z
    .object({ pillars: z.array(pillarSchema).optional().default([]) })
    .optional()
    .default({ pillars: [] }),
  domain: z.string().nullable().optional().default(null),
  kpis: kpisSchema.optional(),
  kpis_previous: kpisSchema.nullable().optional().default(null),
  leaderboard: z.array(leaderSchema).optional().default([]),
  engines: z.array(engineSchema).optional().default([]),
  prompt_performance: promptPerformanceSchema.optional(),
  citations: z.object({ sources: z.array(sourceSchema), has_previous: z.boolean() }).optional(),
  errors: errorsSchema.optional(),
})
export type SiteAuditOverview = z.infer<typeof siteAuditOverviewSchema>

export const siteAuditRunSchema = z.object({
  status: z.string(),
  progress: z.number(),
  phase: z.string().optional().default(''),
  score: numOrNull,
  error: z.string().optional().default(''),
  overview: siteAuditOverviewSchema.nullable(),
  updated_at: z.string().optional(),
})
export type SiteAuditRun = z.infer<typeof siteAuditRunSchema>

/** The run's Site Audit Overview; `overview` is null when the run did not use the Site Audit. */
export async function getSiteAudit(slug: string): Promise<SiteAuditRun> {
  return siteAuditRunSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/site-audit/`))
}

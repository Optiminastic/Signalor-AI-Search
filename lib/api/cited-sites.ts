import { z } from 'zod'

import { apiGet } from './client'
import { withoutLocked } from './prompts'

/** The first-visit popup: third-party sites AI cited in answers that didn't name the brand. */

const siteSchema = z.object({
  domain: z.string(),
  /** How many of the brand's prompts it was cited for. */
  prompts: z.number(),
  engines: z.array(z.string()).default([]),
  /** On a similar site we sell: the cited site it stands in for. */
  like: z.string().optional(),
})
export type CitedSite = z.infer<typeof siteSchema>

/** An account without a plan gets the first three sites; the count stays the real one. */
const sitesSchema = z.preprocess(withoutLocked, z.array(siteSchema).default([]))
const groupSchema = z.object({ count: z.number(), sites: sitesSchema })
export type CitedSiteGroup = z.infer<typeof groupSchema>

const summarySchema = z.object({
  /** True until the brand's second analysis finishes. */
  first_analysis: z.boolean().default(false),
  /** True while new sites are still being labelled: ask again before showing anything. */
  sorting: z.boolean().default(false),
  total: z.number(),
  own_site_cited: z.boolean().default(false),
  top: sitesSchema,
  /** Sites we sell: the cited one, or one like it. */
  available: groupSchema,
  on_request: groupSchema,
})
export type CitedSitesSummary = z.infer<typeof summarySchema>

export async function getCitedSites(slug: string): Promise<CitedSitesSummary> {
  const path = `/api/analyzer/runs/s/${encodeURIComponent(slug)}/backlinks/cited-sites/`
  return summarySchema.parse(await apiGet<unknown>(path))
}

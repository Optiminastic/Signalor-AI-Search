import { z } from 'zod'

import { apiGet } from './client'

/**
 * The ten GEO pillars of an analysis, with the brand's mentions elsewhere and the AI bot checks
 * (`GET /api/analyzer/runs/s/<slug>/geo-pillars/`). Reading it never starts a measurement.
 */

const checkSchema = z.object({
  label: z.string(),
  /** 0-100, or null when this check couldn't be done. */
  value: z.number().nullable(),
  detail: z.string(),
})

const pillarSchema = z.object({
  key: z.string(),
  label: z.string(),
  max: z.number(),
  score: z.number().nullable(),
  points: z.number().nullable(),
  /** Why there is no score; empty when there is one. */
  reason: z.string(),
  checks: z.array(checkSchema),
})
export type GeoPillar = z.infer<typeof pillarSchema>

const mentionSchema = z.object({
  /** The page's address, or Google's link to it when Google doesn't give the address. */
  url: z.string(),
  site: z.string(),
  title: z.string(),
  text: z.string(),
  /** "Wikipedia", "Reddit", "Review sites", "Other websites"… */
  place: z.string(),
  /** One of the brand's own profiles, as far as we can tell. */
  own: z.boolean(),
})
export type BrandMention = z.infer<typeof mentionSchema>

const mentionsSchema = z.object({
  pages: z.array(mentionSchema),
  /** Every place looked at; null where the search failed. */
  places: z.array(z.object({ place: z.string(), count: z.number().nullable() })),
})
export type BrandMentions = z.infer<typeof mentionsSchema>

const citedPageSchema = z.object({
  url: z.string(),
  site: z.string(),
  title: z.string(),
  /** How many of the brand's AI answers use this page as a source. */
  answers: z.number(),
  engines: z.array(z.string()),
  prompts: z.array(z.string()),
  /** Tracked competitors the page names. */
  names: z.array(z.string()),
})
export type CitedPage = z.infer<typeof citedPageSchema>

const citedSchema = z.object({
  /** Pages AI cites, without your own site and your competitors' sites. */
  total: z.number(),
  opened: z.number(),
  mentions: z.number(),
  unknown: z.number(),
  /** The ones that don't mention the brand, most used first. */
  pages: z.array(citedPageSchema),
})
export type CitedPages = z.infer<typeof citedSchema>

const botSchema = z.object({
  bot: z.string(),
  engine: z.string(),
  access: z.enum(['ok', 'blocked', 'challenge', 'rule_only', 'unknown']).catch('unknown'),
  status: z.number().nullable(),
  /** robots.txt lets it in; null when that file couldn't be read. */
  allowed: z.boolean().nullable(),
})
export type GeoBot = z.infer<typeof botSchema>

export const geoPillarsSchema = z.object({
  status: z.enum(['ready', 'measuring', 'none']),
  value: z.number().nullable(),
  /** How many of the 100 points could be measured. */
  measured_points: z.number(),
  /** How many pages of the site were opened and read; missing from an older backend. */
  pages_read: z.number().optional(),
  pillars: z.array(pillarSchema),
  /** Pages on other sites that mention the brand; null until they have been looked up. */
  mentions: mentionsSchema.nullable(),
  /** Pages AI cites that leave the brand out; null until they have been checked. */
  cited: citedSchema.nullable(),
  bots: z.array(botSchema),
  llms_txt: z.boolean().nullable(),
  measured_at: z.string().nullable(),
})
export type GeoPillars = z.infer<typeof geoPillarsSchema>

export async function getGeoPillars(slug: string): Promise<GeoPillars> {
  return geoPillarsSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/geo-pillars/`))
}

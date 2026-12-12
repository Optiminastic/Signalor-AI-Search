import { z } from 'zod'

import { apiGet } from './client'

/**
 * Backlinks > Profile tab — DataForSEO backlink numbers for the brand or one of
 * its tracked competitors. Backed by `runs/s/<slug>/backlinks/profile/` (overview)
 * and `.../profile/table/` (referring domains, links, top pages). Cached a day
 * server-side; authority and spam scores are 0-100.
 */

const profileDomainSchema = z.object({
  domain: z.string(),
  name: z.string(),
  is_brand: z.boolean(),
})

const summarySchema = z.object({
  referring_domains: z.number(),
  backlinks: z.number(),
  authority: z.number(),
  link_spam_score: z.number(),
  linking_pages: z.number(),
  broken_links: z.number(),
  broken_pages: z.number(),
  site_spam_score: z.number(),
})

const historyRowSchema = z.object({
  month: z.string(),
  referring_domains: z.number(),
  backlinks: z.number(),
  authority: z.number(),
  new_backlinks: z.number(),
  lost_backlinks: z.number(),
  new_domains: z.number(),
  lost_domains: z.number(),
})

const profileSchema = z.object({
  domains: z.array(profileDomainSchema),
  domain: z.string(),
  summary: summarySchema,
  history: z.array(historyRowSchema),
  updated_at: z.string(),
})

const domainRowSchema = z.object({
  domain: z.string(),
  backlinks: z.number(),
  linking_pages: z.number(),
  authority: z.number(),
  spam: z.number(),
  first_seen: z.string().nullable(),
  broken_links: z.number(),
})

const linkRowSchema = z.object({
  url_from: z.string(),
  domain_from: z.string(),
  url_to: z.string(),
  anchor: z.string(),
  dofollow: z.boolean(),
  authority: z.number(),
  spam: z.number(),
  first_seen: z.string().nullable(),
  is_broken: z.boolean(),
})

const pageRowSchema = z.object({
  page: z.string(),
  referring_domains: z.number(),
  backlinks: z.number(),
  authority: z.number(),
  broken_links: z.number(),
})

export type ProfileDomain = z.infer<typeof profileDomainSchema>
export type BacklinkSummary = z.infer<typeof summarySchema>
export type BacklinkHistoryRow = z.infer<typeof historyRowSchema>
export type BacklinkProfile = z.infer<typeof profileSchema>
export type DomainRow = z.infer<typeof domainRowSchema>
export type LinkRow = z.infer<typeof linkRowSchema>
export type PageRow = z.infer<typeof pageRowSchema>

export type ProfileTableKind = 'domains' | 'links' | 'pages'

export type ProfileTable =
  | { kind: 'domains'; rows: DomainRow[]; total: number; updated_at: string }
  | { kind: 'links'; rows: LinkRow[]; total: number; updated_at: string }
  | { kind: 'pages'; rows: PageRow[]; total: number; updated_at: string }

const ROW_SCHEMA = { domains: domainRowSchema, links: linkRowSchema, pages: pageRowSchema }

export async function getBacklinkProfile(slug: string, domain?: string): Promise<BacklinkProfile> {
  return profileSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/backlinks/profile/`, {
      params: { domain },
    }),
  )
}

export async function getBacklinkTable(
  slug: string,
  domain: string,
  kind: ProfileTableKind,
): Promise<ProfileTable> {
  const body = z
    .object({ rows: z.array(z.unknown()), total: z.number(), updated_at: z.string() })
    .parse(
      await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/backlinks/profile/table/`, {
        params: { domain, tab: kind },
      }),
    )
  const rows = z.array(ROW_SCHEMA[kind]).parse(body.rows)
  return { ...body, kind, rows } as ProfileTable
}

import { z } from 'zod'

import { apiDelete, apiGet, apiPost } from './client'
import { listingSchema } from './marketplace'

/**
 * Backlinks explorer (Backlinks, Anchors, Referring domains, Indexed pages) and the
 * comparison Overview. Backed by `runs/s/<slug>/backlinks/explore/<section>/` and
 * `.../backlinks/compare/`. Filters travel as query parameters the server whitelists;
 * every answer is cached a day server-side. Authority is DataForSEO's 0-100 rank.
 */

export type ExplorerSection = 'backlinks' | 'anchors' | 'domains' | 'pages'

const domainSchema = z.object({
  domain: z.string(),
  name: z.string(),
  is_brand: z.boolean(),
  /** brand | tracked (the brand's competitors) | added (added on the Backlinks page). */
  source: z.enum(['brand', 'tracked', 'added']).catch('tracked'),
})

const backlinkRow = z.object({
  url_from: z.string(),
  domain_from: z.string(),
  title: z.string(),
  url_to: z.string(),
  anchor: z.string(),
  kind: z.enum(['text', 'image']),
  dofollow: z.boolean(),
  attributes: z.array(z.string()),
  authority: z.number(),
  page_authority: z.number(),
  first_seen: z.string().nullable(),
  last_seen: z.string().nullable(),
  is_new: z.boolean(),
  is_lost: z.boolean(),
})

const anchorRow = z.object({
  anchor: z.string(),
  label: z.enum(['empty', 'spam', 'url', 'branded', 'generic', 'keyword']),
  backlinks: z.number(),
  domains: z.number(),
  first_seen: z.string().nullable(),
  lost_on: z.string().nullable(),
})

const referringRow = z.object({
  domain: z.string(),
  authority: z.number(),
  backlinks: z.number(),
  linking_pages: z.number(),
  spam: z.number(),
  first_seen: z.string().nullable(),
  lost_on: z.string().nullable(),
})

const pageRow = z.object({
  page: z.string(),
  title: z.string(),
  status: z.number().nullable(),
  backlinks: z.number(),
  domains: z.number(),
  external_links: z.number(),
  internal_links: z.number(),
  checked_on: z.string().nullable(),
})

export type BacklinkRow = z.infer<typeof backlinkRow>
export type AnchorRow = z.infer<typeof anchorRow>
export type ReferringRow = z.infer<typeof referringRow>
export type IndexedPageRow = z.infer<typeof pageRow>
export type ExplorerDomain = z.infer<typeof domainSchema>

interface RowBySection {
  backlinks: BacklinkRow
  anchors: AnchorRow
  domains: ReferringRow
  pages: IndexedPageRow
}

const ROW = { backlinks: backlinkRow, anchors: anchorRow, domains: referringRow, pages: pageRow }

const pageMeta = z.object({
  domains: z.array(domainSchema),
  domain: z.string(),
  filters: z.record(z.string(), z.string()),
  sort: z.string(),
  page: z.number(),
  page_size: z.number(),
  total: z.number(),
  rows: z.array(z.unknown()),
  updated_at: z.string(),
})

export type ExplorerPage<S extends ExplorerSection> = Omit<z.infer<typeof pageMeta>, 'rows'> & {
  rows: RowBySection[S][]
}

/** Filters and paging, exactly as the page address carries them. */
export type ExplorerParams = Record<string, string>

/**
 * Backlink pages ask DataForSEO for fresh data the first time, which can take
 * well over the default 10 seconds; the server caches it for a day after that.
 */
const SLOW_REQUEST_MS = 90_000

export async function getExplorerPage<S extends ExplorerSection>(
  slug: string,
  section: S,
  params: ExplorerParams,
): Promise<ExplorerPage<S>> {
  const body = pageMeta.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/backlinks/explore/${section}/`, {
      params,
      signal: AbortSignal.timeout(SLOW_REQUEST_MS),
    }),
  )
  const rows = z.array(ROW[section]).parse(body.rows) as RowBySection[S][]
  return { ...body, rows }
}

const countsSchema = z.record(z.string(), z.number())

const compareRow = domainSchema.extend({
  summary: z.object({
    referring_domains: z.number(),
    backlinks: z.number(),
    authority: z.number(),
    referring_ips: z.number(),
    link_types: countsSchema,
    link_attributes: countsSchema,
  }),
  history: z.array(
    z.object({ month: z.string(), referring_domains: z.number(), authority: z.number() }),
  ),
  // null when DataForSEO refused the band counts; the rest of the row still shows.
  bands: countsSchema.nullable(),
  updated_at: z.string(),
})

const gapRow = z.object({
  domain: z.string(),
  authority: z.number(),
  backlinks: z.array(z.number()),
  offer: listingSchema.nullable(),
})

const compareSchema = z.object({
  domains: z.array(domainSchema),
  rows: z.array(compareRow),
  gap: z.array(gapRow),
  gap_targets: z.array(z.string()),
  /** The link-gap lookup failed (not "no gaps"). */
  gap_unavailable: z.boolean().optional().default(false),
  /** Competitors whose numbers couldn't be fetched; they're left out of the rows. */
  unavailable: z.array(z.string()).optional().default([]),
})

export type CompareRow = z.infer<typeof compareRow>
export type GapRow = z.infer<typeof gapRow>
export type BacklinkCompare = z.infer<typeof compareSchema>

export async function getBacklinkCompare(
  slug: string,
  domains: string[],
): Promise<BacklinkCompare> {
  return compareSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/backlinks/compare/`, {
      params: { domains: domains.join(',') || undefined },
      signal: AbortSignal.timeout(SLOW_REQUEST_MS),
    }),
  )
}

const domainListSchema = z.object({ domains: z.array(domainSchema) })
const domainsPath = (slug: string): string =>
  `/api/analyzer/runs/s/${slug}/backlinks/compare/domains/`

/** Add a domain to compare against; returns it as the server saved it (bare domain). */
export async function addCompareDomain(slug: string, domain: string): Promise<string> {
  const body = await apiPost<unknown>(domainsPath(slug), { domain })
  return domainListSchema.extend({ domain: z.string() }).parse(body).domain
}

/** Remove a domain this brand added (tracked competitors stay). */
export async function removeCompareDomain(slug: string, domain: string): Promise<ExplorerDomain[]> {
  const body = await apiDelete<unknown>(domainsPath(slug), undefined, { params: { domain } })
  return domainListSchema.parse(body).domains
}

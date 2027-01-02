import { z } from 'zod'

import { apiGet, apiPost } from './client'
import { promptHeaders } from './onboarding-profile'
import { recommendationSchema } from './recommendations'

/**
 * Analyzer API — the signalor backend's per-project (AnalysisRun) data. Every
 * rich dashboard endpoint is scoped by a run `slug` (`/api/analyzer/runs/s/<slug>/…`).
 * The active slug is resolved by `useActiveProject` (org → latest run).
 *
 * Schemas validate only the fields the UI consumes; unknown fields pass through.
 */

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim()
}

/* ─────────────────────────────────────────────────────────── runs (projects) */

export const runSummarySchema = z.object({
  id: z.number(),
  slug: z.string(),
  url: z.string(),
  country: z.string().optional().default(''),
  run_type: z.string().optional().default(''),
  status: z.string(),
  progress: z.number().optional().default(0),
  composite_score: z.number().nullable().optional(),
  created_at: z.string(),
})

export type RunSummary = z.infer<typeof runSummarySchema>

/** GET /api/analyzer/runs/?email=&org_id= → the org's analysis runs (newest first). */
export async function getRuns(email: string, orgId?: number): Promise<RunSummary[]> {
  const data = await apiGet<unknown>('/api/analyzer/runs/', {
    params: { email: normalizeEmail(email), org_id: orgId ? String(orgId) : undefined },
  })
  return z.array(runSummarySchema).parse(data)
}

// Lightweight poll surface for a single in-flight run: status + 0-100 progress.
export const runStatusSchema = z.object({
  id: z.number(),
  status: z.string(), // pending | crawling | analyzing | scoring | complete | failed
  progress: z.number().optional().default(0),
  composite_score: z.number().nullable().optional(),
})
export type RunStatus = z.infer<typeof runStatusSchema>

/** GET /api/analyzer/runs/<id>/status/ → the run's live status + progress. */
export async function getRunStatus(runId: number): Promise<RunStatus> {
  return runStatusSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/${runId}/status/`))
}

export interface StartAnalysisInput {
  url: string
  email: string
  orgId?: number
  runType?: string
  brandName?: string
  prompts?: string[]
  verifyOrgWorkspace?: boolean
}

export const startAnalysisResultSchema = z
  .object({
    id: z.number().optional(),
    slug: z.string().optional(),
    status: z.string().optional(),
  })
  .passthrough()
export type StartAnalysisResult = z.infer<typeof startAnalysisResultSchema>

/** POST /api/analyzer/analyze/ → kick off a fresh analysis run for a brand URL. */
export async function startAnalysis(
  input: StartAnalysisInput,
  onboardingToken?: string,
): Promise<StartAnalysisResult> {
  const body = {
    url: input.url,
    email: normalizeEmail(input.email),
    org_id: input.orgId,
    run_type: input.runType ?? 'single_page',
    brand_name: input.brandName,
    prompts: input.prompts,
    verify_org_workspace: input.verifyOrgWorkspace,
  }
  // Without a plan the backend only starts a run for a caller holding a single-use onboarding token.
  const options = onboardingToken ? { headers: await promptHeaders(onboardingToken) } : undefined
  const data = await apiPost<unknown>('/api/analyzer/analyze/', body, options)
  return startAnalysisResultSchema.parse(data)
}

export interface GeneratePromptsInput {
  brandName: string
  brandUrl: string
  /** The brand created in onboarding: its approved profile grounds the prompts. */
  orgId?: number | null
}

const generatePromptsSchema = z.object({ prompts: z.array(z.string()) })
const generateKeywordsSchema = z.object({ keywords: z.array(z.string()) })

/** POST /api/analyzer/generate-prompts/ → AI-suggested tracking prompts for a brand. */
export async function generatePrompts(
  input: GeneratePromptsInput,
  onboardingToken?: string,
): Promise<string[]> {
  const data = await apiPost<unknown>(
    '/api/analyzer/generate-prompts/',
    { brand_name: input.brandName, brand_url: input.brandUrl, org_id: input.orgId ?? undefined },
    { headers: await promptHeaders(onboardingToken) },
  )
  return generatePromptsSchema.parse(data).prompts
}

/** POST /api/analyzer/suggest-keywords/ → Google search keywords to track (token-gated like prompts). */
export async function generateKeywords(
  input: GeneratePromptsInput,
  onboardingToken?: string,
): Promise<string[]> {
  const data = await apiPost<unknown>(
    '/api/analyzer/suggest-keywords/',
    { brand_name: input.brandName, brand_url: input.brandUrl, org_id: input.orgId ?? undefined },
    { headers: await promptHeaders(onboardingToken) },
  )
  return generateKeywordsSchema.parse(data).keywords
}

/* ───────────────────────────────────────────────────────────────── visibility */

export const sovEngineSchema = z.object({
  engine: z.string(),
  total: z.number(),
  mentioned: z.number(),
  sov_pct: z.number(),
})
export type SovEngine = z.infer<typeof sovEngineSchema>

/** GET runs/s/<slug>/share-of-voice/ → per-engine share of voice. */
export async function getShareOfVoice(slug: string): Promise<SovEngine[]> {
  return z
    .array(sovEngineSchema)
    .parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/share-of-voice/`))
}

export const visibilitySeriesSchema = z.object({
  points: z.array(z.object({ date: z.string(), score: z.number() })),
  current: z.number(),
  previous: z.number(),
  delta_pct: z.number(),
  direction: z.enum(['up', 'down']).or(z.string()),
})
export type VisibilitySeries = z.infer<typeof visibilitySeriesSchema>

/** GET runs/s/<slug>/visibility-series/ → score over time + delta. */
export async function getVisibilitySeries(slug: string, days = 30): Promise<VisibilitySeries> {
  return visibilitySeriesSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/visibility-series/`, {
      params: { days: String(days) },
    }),
  )
}

export const aiRecSummarySchema = z.object({
  total: z.number(),
  mentioned: z.number(),
  recommended: z.number(),
  cited: z.number(),
  mention_pct: z.number(),
  recommendation_pct: z.number(),
  citation_pct: z.number(),
  per_engine: z.array(
    z.object({
      engine: z.string(),
      total: z.number(),
      mentioned: z.number(),
      recommended: z.number(),
      cited: z.number(),
      recommendation_pct: z.number(),
    }),
  ),
})
export type AiRecSummary = z.infer<typeof aiRecSummarySchema>

/** GET runs/s/<slug>/ai-recommendation-summary/ → mention/recommend/cite rollup. */
export async function getAiRecommendationSummary(slug: string): Promise<AiRecSummary> {
  return aiRecSummarySchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/ai-recommendation-summary/`),
  )
}

export const topSourcesSchema = z.object({
  sources: z.array(
    z.object({
      name: z.string(),
      engine: z.string(),
      mentions: z.number(),
      impact: z.string(),
      spark: z.array(z.number()),
      sentiment: z.number(),
    }),
  ),
})
export type TopSources = z.infer<typeof topSourcesSchema>

/** GET runs/s/<slug>/top-sources/ → per-engine mention sources + sparkline. */
export async function getTopSources(slug: string): Promise<TopSources> {
  return topSourcesSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/top-sources/`))
}

/* ──────────────────────────────────────────────────────────── domain authority */

export const domainAuthoritySchema = z.object({
  domain: z.string(),
  domain_rating: z.number().nullable(),
  global_rank: z.number().nullable(),
  backlinks: z.number().nullable(),
  linking_websites: z.number().nullable(),
  /** "ahrefs" | "openpagerank" | null (unavailable). */
  source: z.string().nullable(),
  fetched_at: z.string().nullable(),
  /** Why the payload is empty: "not_configured" | "invalid_domain" |
   *  "upstream_error". Absent on a successful read, and on older backends. */
  reason: z.string().nullish(),
})
export type DomainAuthority = z.infer<typeof domainAuthoritySchema>

/** GET runs/s/<slug>/domain-authority/ → DR (+ backlinks when Ahrefs is on). */
export async function getDomainAuthority(slug: string): Promise<DomainAuthority> {
  return domainAuthoritySchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/domain-authority/`),
  )
}

/* ────────────────────────────────────────────────────────────────── citations */

export { citationsSchema, getCitations, type Citations } from './citations'

/* ─────────────────────────────────────────────────────────────────── rankings */

/** Only the fields the Overview reads; the endpoint returns more per row. */
export const rankingsSchema = z.object({
  rows: z
    .array(
      z.object({
        is_you: z.boolean().optional().default(false),
        /** 0-100 over answers that name the player; absent when none do. */
        sentiment: z.number().nullable().optional(),
      }),
    )
    .default([]),
})
export type Rankings = z.infer<typeof rankingsSchema>

/** GET runs/s/<slug>/rankings/ → brand + competitors ranked by visibility (brand row has sentiment). */
export async function getRankings(slug: string): Promise<Rankings> {
  return rankingsSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/rankings/`))
}

/** Per-page pillar breakdown. The brand's root page mirrors the run composite. */
export const pageScoreSchema = z
  .object({
    url: z.string().optional().default(''),
    content_score: z.number().nullable().optional(),
    schema_score: z.number().nullable().optional(),
    eeat_score: z.number().nullable().optional(),
    technical_score: z.number().nullable().optional(),
    entity_score: z.number().nullable().optional(),
    ai_visibility_score: z.number().nullable().optional(),
    composite_score: z.number().nullable().optional(),
  })
  .passthrough()
export type PageScore = z.infer<typeof pageScoreSchema>

/* ──────────────────────────────────────────────────────────────── competitors */

export const competitorSchema = z.object({
  id: z.number(),
  name: z.string(),
  url: z.string().optional().default(''),
  industry: z.string().optional().default(''),
  tier: z.string().optional().default(''),
  target_market: z.string().optional().default(''),
  geography: z.string().optional().default(''),
  pricing_model: z.string().optional().default(''),
  estimated_revenue_band: z.string().optional().default(''),
  positioning: z.string().optional().default(''),
  relevance_score: z.number().nullable().optional(),
  composite_score: z.number().nullable().optional(),
  scored: z.boolean().optional().default(false),
  /** The competitor's own crawled-page pillar scores (static pillars only). */
  page_score: pageScoreSchema.nullable().optional(),
})
export type Competitor = z.infer<typeof competitorSchema>

/** GET runs/s/<slug>/competitors/ → discovered + scored competitors. */
export async function getCompetitors(slug: string): Promise<Competitor[]> {
  return z
    .array(competitorSchema)
    .parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/competitors/`))
}

/* Prompt tracker API lives in ./prompts (list / create / recheck / delete). */

/* ─────────────────────────────────────────────────────────── recommendations */

// Extracted to their own module when this file hit the size cap; re-exported
// so existing imports keep working.
export {
  recommendationSchema,
  recommendationStepSchema,
  type Recommendation,
} from './recommendations'

const runDetailSchema = z
  .object({
    slug: z.string(),
    url: z.string().optional().default(''),
    display_brand_name: z.string().nullable().optional(),
    composite_score: z.number().nullable().optional(),
    recommendations: z.array(recommendationSchema).optional().default([]),
    page_scores: z.array(pageScoreSchema).optional().default([]),
  })
  .passthrough()
export type RunDetail = z.infer<typeof runDetailSchema>

/** GET runs/s/<slug>/ → full project detail (recommendations, scores, …). */
export async function getRunDetail(slug: string): Promise<RunDetail> {
  return runDetailSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/`))
}

/* ─────────────────────────────────────────────────────────────────── sitemap */

export const sitemapAuditSchema = z
  .object({
    status: z.string().optional().default(''),
    sitemap_url: z.string().optional().default(''),
    crawl_limit: z.number().optional().default(0),
    total_urls: z.number().optional().default(0),
    indexed_count: z.number().optional().default(0),
    redirect_count: z.number().optional().default(0),
    queued_count: z.number().optional().default(0),
    failed_count: z.number().optional().default(0),
    avg_lcp_ms: z.number().nullable().optional(),
    avg_fcp_ms: z.number().nullable().optional(),
    avg_ttfb_ms: z.number().nullable().optional(),
    avg_ai_score: z.number().nullable().optional(),
  })
  .passthrough()
export type SitemapAudit = z.infer<typeof sitemapAuditSchema>

export const sitemapPageSchema = z
  .object({
    path: z.string().optional().default(''),
    title: z.string().optional().default(''),
    status_code: z.number().optional().default(0),
    word_count: z.number().optional().default(0),
    text_ratio: z.number().optional().default(0),
    lcp_ms: z.number().nullable().optional(),
    fcp_ms: z.number().nullable().optional(),
    ttfb_ms: z.number().nullable().optional(),
    resource_count: z.number().optional().default(0),
    resource_bytes: z.number().optional().default(0),
    link_count_total: z.number().optional().default(0),
    link_count_internal: z.number().optional().default(0),
    link_count_external: z.number().optional().default(0),
    ai_score: z.number().nullable().optional(),
    severity: z.string().optional().default(''),
    checked_at: z.string().nullable().optional(),
  })
  .passthrough()
export type SitemapPage = z.infer<typeof sitemapPageSchema>

export const sitemapResponseSchema = z.object({
  audit: sitemapAuditSchema.nullable().optional(),
  pages: z.array(sitemapPageSchema).optional().default([]),
})
export type SitemapResponse = z.infer<typeof sitemapResponseSchema>

/** GET runs/s/<slug>/sitemap/ → crawl audit + per-page vitals/AI scores. */
export async function getSitemap(slug: string): Promise<SitemapResponse> {
  return sitemapResponseSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/sitemap/`))
}

/* ────────────────────────────────────────────────────────────────── backlinks */

export const backlinkRowSchema = z.object({
  id: z.number().optional().default(0),
  name: z.string(),
  category: z.string().optional().default(''),
  priority: z.number().optional().default(3),
  rationale: z.string().optional().default(''),
  submit_url: z.string().optional().default(''),
  description: z.string().optional().default(''),
})
export type BacklinkRow = z.infer<typeof backlinkRowSchema>

export const backlinksFreeSchema = z.object({
  rows: z.array(backlinkRowSchema).optional().default([]),
  has_generated: z.boolean().optional().default(false),
})
export type BacklinksFree = z.infer<typeof backlinksFreeSchema>

/** GET runs/s/<slug>/backlinks/free/ → free citation/backlink opportunities. */
export async function getBacklinksFree(slug: string): Promise<BacklinksFree> {
  return backlinksFreeSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/backlinks/free/`),
  )
}

/* ─────────────────────────────────────────────────────────── actions (tasks) */

export const userActionSchema = z.object({
  id: z.number(),
  action_type: z.string().optional().default(''),
  title: z.string().optional().default(''),
  description: z.string().optional().default(''),
  points_value: z.number().nullable().optional(),
  status: z.string().optional().default(''),
  assignee_email: z.string().optional().default(''),
  score_improvement: z.number().nullable().optional(),
  started_at: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  verified_at: z.string().nullable().optional(),
  verification_message: z.string().optional().default(''),
  created_at: z.string().optional().default(''),
  // FK to the Recommendation this task was materialised from — lets the Tasks
  // table trigger the same auto-fix (looked up by recommendation id).
  recommendation: z.number().nullable().optional(),
  // Attribution: which signal completing this task moves, and what that does.
  // Read off the linked Recommendation server-side (see UserActionSerializer).
  pillar: z.string().optional().default(''),
  finding_code: z.string().optional().default(''),
  priority: z.string().optional().default(''),
  /** Provenance of the source recommendation: "analyzer" | "ai_insight" | "geo_signal". */
  task_source: z.string().optional().default(''),
  attribution: z
    .object({ signal: z.string().default(''), effect: z.string().default('') })
    .optional(),
  /** The tracked prompt this task targets, when it has one — lets the row link
   *  straight to that prompt instead of making the user hunt for it. */
  prompt_track_id: z.number().nullable().optional(),
})
export type UserAction = z.infer<typeof userActionSchema>

/** GET /api/analyzer/actions/?email= → role-scoped GEO tasks (admin: all agency; member: assigned). */
/** The caller's tasks; with ``orgId`` only that brand's (the dashboard's active brand). */
export async function getActions(email: string, orgId?: number): Promise<UserAction[]> {
  const params = { email: normalizeEmail(email), ...(orgId ? { org_id: String(orgId) } : {}) }
  return z
    .array(userActionSchema)
    .parse(await apiGet<unknown>('/api/analyzer/actions/', { params }))
}

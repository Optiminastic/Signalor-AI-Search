import { z } from 'zod'

import { apiDelete, apiGet, apiPatch, apiPost } from './client'

/**
 * Content > Articles: article templates (a brand's saved setup) and the articles
 * written from them. Settings mirror the backend's ArticleSettings exactly; the
 * backend validates them again and fills any missing value with its default.
 */

export const ARTICLE_TYPES = [
  'blog_post',
  'guide',
  'how_to',
  'listicle',
  'comparison',
  'case_study',
  'news',
] as const
export const TONES = [
  'professional',
  'friendly',
  'conversational',
  'authoritative',
  'playful',
] as const
export const LENGTHS = ['short', 'medium', 'long'] as const
export const POINTS_OF_VIEW = ['we', 'you', 'neutral'] as const
export const LANGUAGES: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  pt: 'Portuguese',
  nl: 'Dutch',
  hi: 'Hindi',
  ja: 'Japanese',
  ar: 'Arabic',
}

const requiredLinkSchema = z.object({ url: z.string(), anchor: z.string().default('') })
export type RequiredLink = z.infer<typeof requiredLinkSchema>

export const articleSettingsSchema = z.object({
  content: z.object({
    article_type: z.enum(ARTICLE_TYPES).default('blog_post'),
    tone: z.enum(TONES).default('professional'),
    length: z.enum(LENGTHS).default('medium'),
    audience: z.string().default(''),
    language: z.string().default('en'),
    point_of_view: z.enum(POINTS_OF_VIEW).default('we'),
  }),
  knowledge: z.object({ notes: z.string().default('') }),
  formatting: z.object({
    tables: z.boolean().default(true),
    quotes: z.boolean().default(true),
    lists: z.boolean().default(true),
  }),
  structure: z.object({
    key_takeaways: z.boolean().default(true),
    conclusion: z.boolean().default(true),
    faqs: z.boolean().default(true),
    cta_url: z.string().default(''),
    cta_text: z.string().default(''),
  }),
  linking: z.object({
    internal_links: z.boolean().default(true),
    required_links: z.array(requiredLinkSchema).default([]),
    external_links: z.boolean().default(true),
  }),
  images: z.object({
    featured_image: z.boolean().default(true),
    in_article: z.number().default(2),
    style: z.string().default('photographic'),
  }),
  translate: z.object({ languages: z.array(z.string()).default([]) }),
  videos: z.object({ youtube: z.boolean().default(false) }),
})
export type ArticleSettings = z.infer<typeof articleSettingsSchema>

const templateSchema = z.object({
  id: z.number(),
  name: z.string(),
  settings: articleSettingsSchema,
  updated_at: z.string(),
})
export type ArticleTemplate = z.infer<typeof templateSchema>

const templatesSchema = z.object({
  templates: z.array(templateSchema).default([]),
  defaults: articleSettingsSchema,
})
export type ArticleTemplates = z.infer<typeof templatesSchema>

export const ARTICLE_STATUSES = ['queued', 'generating', 'ready', 'published', 'failed'] as const
export type ArticleStatus = (typeof ARTICLE_STATUSES)[number]

const funnelSchema = z
  .object({ awareness: z.number(), evaluation: z.number(), decision: z.number() })
  .partial()
  .default({})
export type Funnel = z.infer<typeof funnelSchema>

const summarySchema = z.object({
  id: z.number(),
  topic: z.string(),
  title: z.string().default(''),
  status: z.enum(ARTICLE_STATUSES),
  check_passed: z.boolean().nullable().default(null),
  keyword: z.string().default(''),
  search_volume: z.number().nullable().default(null),
  keyword_difficulty: z.number().nullable().default(null),
  funnel: funnelSchema,
  language: z.string().default('en'),
  template_id: z.number().nullable().default(null),
  translation_of: z.number().nullable().default(null),
  is_article: z.boolean().default(false),
  created_at: z.string(),
  updated_at: z.string(),
})
export type ArticleSummary = z.infer<typeof summarySchema>

const imageBriefSchema = z.object({
  placement: z.string().default(''),
  alt_text: z.string().default(''),
  prompt: z.string().default(''),
})
export type ImageBrief = z.infer<typeof imageBriefSchema>

const videoSchema = z.object({
  id: z.string(),
  title: z.string().default(''),
  channel: z.string().default(''),
})

export const PLATFORMS = [
  'wordpress',
  'shopify',
  'github',
  'webflow',
  'wix',
  'hubspot',
  'ghost',
  'webhook',
] as const
/** Blogs connected with the owner's own key, from the publish window. */
export const KEYED_PLATFORMS = ['webflow', 'wix', 'hubspot', 'ghost', 'webhook'] as const
export type KeyedPlatform = (typeof KEYED_PLATFORMS)[number]
export type Platform = (typeof PLATFORMS)[number]
export const PUBLISH_MODES = ['draft', 'live', 'scheduled'] as const
export type PublishMode = (typeof PUBLISH_MODES)[number]

export const publicationSchema = z.object({
  id: z.number(),
  draft_id: z.number(),
  title: z.string().default(''),
  platform: z.enum(PLATFORMS),
  mode: z.enum(PUBLISH_MODES),
  status: z.enum(['queued', 'sending', 'done', 'failed', 'unknown']),
  publish_at: z.string().nullable().default(null),
  url: z.string().default(''),
  edit_url: z.string().default(''),
  error: z.string().default(''),
  live_ok: z.boolean().nullable().default(null),
  checked_at: z.string().nullable().default(null),
  created_at: z.string(),
})
export type Publication = z.infer<typeof publicationSchema>

const targetSchema = z.object({
  platform: z.enum(PLATFORMS),
  label: z.string(),
  connected: z.boolean(),
  name: z.string().default(''),
  can_schedule: z.boolean(),
})
export type PublishTarget = z.infer<typeof targetSchema>

export interface PublishRequest {
  platform: Platform
  mode: PublishMode
  publish_at?: string
}

/** The Agent's edit waiting for the owner to keep or discard ("Edit with Agent"). */
const proposedEditSchema = z.object({
  id: z.string(),
  instruction: z.string().default(''),
  summary: z.string().default(''),
  title: z.string(),
  meta_description: z.string().default(''),
  markdown: z.string(),
  check_passed: z.boolean().nullable().default(null),
  check_issues: z.array(z.string()).default([]),
  created_at: z.string().default(''),
})
export type ProposedEdit = z.infer<typeof proposedEditSchema>

const detailSchema = summarySchema.extend({
  meta_description: z.string().default(''),
  markdown: z.string().default(''),
  check_issues: z.array(z.string()).default([]),
  include_faq: z.boolean().default(true),
  author: z
    .object({ name: z.string(), bio: z.string().default('') })
    .nullable()
    .default(null),
  error: z.string().default(''),
  extras: z
    .object({
      image_briefs: z.array(imageBriefSchema).default([]),
      video: videoSchema.nullable().default(null),
      links: z.array(z.string()).default([]),
      word_count: z.number().default(0),
      proposed_edit: proposedEditSchema,
    })
    .partial()
    .default({}),
  translations: z
    .array(z.object({ id: z.number(), language: z.string(), status: z.enum(ARTICLE_STATUSES) }))
    .default([]),
  publications: z.array(publicationSchema).default([]),
})
export type ArticleDetail = z.infer<typeof detailSchema>

/** Keep or discard the Agent's pending edit of the article, named by its id. */
export async function decideProposedEdit(
  slug: string,
  articleId: number,
  edit: { id: string; keep: boolean },
): Promise<ArticleDetail> {
  const body = { id: edit.id, decision: edit.keep ? 'keep' : 'discard' }
  const data = await apiPost<unknown>(
    `${contentBase(slug)}drafts/${articleId}/proposed-edit/`,
    body,
  )
  return detailSchema.parse(data)
}

export interface NewArticle {
  topic: string
  keyword?: string
  template_id?: number | null
  /** Omitted: the template's settings as they are. */
  settings?: ArticleSettings
  /** YYYY-MM-DD: plan it for that day; it's written the day before. */
  scheduled_for?: string
  /** One of the brand's open prompt gaps to answer, and the prompts ticked from it. */
  gap_id?: number | null
  prompts?: string[]
}

const contentBase = (slug: string): string => `/api/analyzer/runs/s/${slug}/content/`

export async function getTemplates(slug: string): Promise<ArticleTemplates> {
  return templatesSchema.parse(await apiGet<unknown>(`${contentBase(slug)}templates/`))
}

export async function createTemplate(
  slug: string,
  body: { name: string; settings: ArticleSettings },
): Promise<ArticleTemplate> {
  return templateSchema.parse(await apiPost<unknown>(`${contentBase(slug)}templates/`, body))
}

export async function updateTemplate(
  slug: string,
  id: number,
  body: { name?: string; settings?: ArticleSettings },
): Promise<ArticleTemplate> {
  return templateSchema.parse(await apiPatch<unknown>(`${contentBase(slug)}templates/${id}/`, body))
}

export async function deleteTemplate(slug: string, id: number): Promise<void> {
  await apiDelete<unknown>(`${contentBase(slug)}templates/${id}/`)
}

const draftsSchema = z.object({ drafts: z.array(summarySchema).default([]) })

/** Articles written from a setup; plain Content page drafts are left out. */
export async function getArticles(slug: string): Promise<ArticleSummary[]> {
  const { drafts } = draftsSchema.parse(await apiGet<unknown>(`${contentBase(slug)}drafts/`))
  return drafts.filter(d => d.is_article)
}

export async function getArticle(slug: string, id: number): Promise<ArticleDetail> {
  return detailSchema.parse(await apiGet<unknown>(`${contentBase(slug)}drafts/${id}/`))
}

export async function createArticle(slug: string, body: NewArticle): Promise<ArticleDetail> {
  return detailSchema.parse(await apiPost<unknown>(`${contentBase(slug)}drafts/`, body))
}

export async function saveArticle(
  slug: string,
  id: number,
  body: { title?: string; markdown?: string },
): Promise<ArticleDetail> {
  return detailSchema.parse(await apiPatch<unknown>(`${contentBase(slug)}drafts/${id}/`, body))
}

export async function deleteArticle(slug: string, id: number): Promise<void> {
  await apiDelete<unknown>(`${contentBase(slug)}drafts/${id}/`)
}

export async function getPublishTargets(slug: string): Promise<PublishTarget[]> {
  const data = z
    .object({ targets: z.array(targetSchema) })
    .parse(await apiGet<unknown>(`${contentBase(slug)}publish/targets/`))
  return data.targets
}

export async function getPublications(slug: string): Promise<Publication[]> {
  const data = z
    .object({ publications: z.array(publicationSchema).default([]) })
    .parse(await apiGet<unknown>(`${contentBase(slug)}publications/`))
  return data.publications
}

export async function publishArticle(
  slug: string,
  id: number,
  body: PublishRequest,
): Promise<Publication> {
  return publicationSchema.parse(
    await apiPost<unknown>(`${contentBase(slug)}drafts/${id}/publications/`, body),
  )
}

export async function checkPublication(slug: string, id: number): Promise<Publication> {
  return publicationSchema.parse(
    await apiPost<unknown>(`${contentBase(slug)}publications/${id}/check/`),
  )
}

export interface BlogConnection {
  platform: KeyedPlatform
  /** The owner's own key for that platform; sent once, never returned. Empty for a webhook. */
  key: string
  /** Wix: the site ID or its dashboard address. Ghost: the site's address. Webhook: its https address. */
  site?: string
  /** Which blog, when the account has several. */
  choice?: string
}

const connectedSchema = z.object({
  platform: z.string(),
  name: z.string(),
  key_hint: z.string(),
  /** A webhook's signing secret, returned once when it's connected. */
  secret: z.string().optional(),
})
export type ConnectedBlog = z.infer<typeof connectedSchema>

/** Checking a key reads the platform (a Webflow site's collections), so allow longer than usual. */
const CONNECT_TIMEOUT_MS = 45_000

export async function connectBlog(slug: string, body: BlogConnection): Promise<ConnectedBlog> {
  const data = await apiPost<unknown>(`${contentBase(slug)}publish/connect/`, body, {
    signal: AbortSignal.timeout(CONNECT_TIMEOUT_MS),
  })
  return connectedSchema.parse(data)
}

export async function disconnectBlog(slug: string, platform: KeyedPlatform): Promise<void> {
  await apiDelete<unknown>(`${contentBase(slug)}publish/connect/${platform}/`)
}

const exportSchema = z.object({ filename: z.string(), content: z.string(), count: z.number() })
export type ArticleExport = z.infer<typeof exportSchema>

/** Finished articles among `ids` as one WordPress import file (Squarespace and others import it). */
export async function exportArticles(slug: string, ids: number[]): Promise<ArticleExport> {
  const data = await apiGet<unknown>(`${contentBase(slug)}export/`, {
    params: { ids: ids.join(',') },
  })
  return exportSchema.parse(data)
}

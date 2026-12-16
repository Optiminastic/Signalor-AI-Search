import { z } from 'zod'

import { apiDelete, apiGet, apiPatch, apiPost } from './client'

/**
 * Content page drafts: a new page written by the content agent for one of the
 * brand's actions (or a topic), grounded in the Brand Profile and fact-checked.
 * Backed by `/api/analyzer/runs/s/<slug>/content/drafts/`.
 */

/** A tracked prompt and its monthly search volume (null when unknown). */
const promptSchema = z.object({ text: z.string(), volume: z.number().nullable().default(null) })
export type DraftPrompt = z.infer<typeof promptSchema>

/** Share of the keyword's searchers in each buying stage (percent); empty until written. */
const funnelSchema = z
  .object({ awareness: z.number(), evaluation: z.number(), decision: z.number() })
  .partial()
  .default({})

export const draftSummarySchema = z.object({
  id: z.number(),
  topic: z.string(),
  title: z.string().default(''),
  status: z.enum(['queued', 'generating', 'ready', 'published', 'failed']),
  check_passed: z.boolean().nullable(),
  action_id: z.number().nullable(),
  in_sow: z.boolean().default(false),
  prompt_count: z.number().default(0),
  prompts_answered: z.number().nullable().default(null),
  scheduled_for: z.string().nullable().default(null),
  keyword: z.string().default(''),
  search_volume: z.number().nullable().default(null),
  keyword_difficulty: z.number().nullable().default(null),
  funnel: funnelSchema,
  published_url: z.string().default(''),
  created_at: z.string(),
  updated_at: z.string(),
})
export type DraftSummary = z.infer<typeof draftSummarySchema>

export const draftSchema = draftSummarySchema.extend({
  meta_description: z.string().default(''),
  markdown: z.string().default(''),
  check_issues: z.array(z.string()).default([]),
  prompts: z.array(promptSchema).default([]),
  include_faq: z.boolean().default(true),
  /** The writer produced FAQs, so the switch can bring them back. */
  has_faq: z.boolean().default(false),
  published_at: z.string().nullable().default(null),
  /** Where the page was sent as a draft in the brand's WordPress; empty until it was sent. */
  cms_edit_url: z.string().default(''),
  /** The brand's byline from Brand Profile; null until someone sets it. */
  author: z
    .object({ name: z.string(), bio: z.string().default('') })
    .nullable()
    .default(null),
  error: z.string().default(''),
})
export type ContentDraft = z.infer<typeof draftSchema>

const base = (slug: string): string => `/api/analyzer/runs/s/${slug}/content/drafts/`
const email = (value: string): string => value.toLowerCase().trim()

export async function listDrafts(slug: string, userEmail: string): Promise<DraftSummary[]> {
  const data = await apiGet<unknown>(base(slug), { params: { email: email(userEmail) } })
  return z.object({ drafts: z.array(draftSummarySchema) }).parse(data).drafts
}

export async function getDraft(slug: string, userEmail: string, id: number): Promise<ContentDraft> {
  const data = await apiGet<unknown>(`${base(slug)}${id}/`, { params: { email: email(userEmail) } })
  return draftSchema.parse(data)
}

/** Starts a draft for an action (or returns the one it already has), or for a topic. */
export async function createDraft(
  slug: string,
  userEmail: string,
  body: { action_id: number } | { topic: string },
): Promise<ContentDraft> {
  const data = await apiPost<unknown>(base(slug), { email: email(userEmail), ...body })
  return draftSchema.parse(data)
}

export interface DraftChanges {
  title?: string
  markdown?: string
  /** YYYY-MM-DD to put it on the calendar, or null to take it off. */
  scheduled_for?: string | null
  /** Add or remove the page's FAQ section. */
  include_faq?: boolean
}

/** Remove a draft or planned page (refused while the agent is writing it). */
export async function deleteDraft(slug: string, userEmail: string, id: number): Promise<void> {
  await apiDelete<unknown>(`${base(slug)}${id}/`, undefined, {
    params: { email: email(userEmail) },
  })
}

export async function saveDraft(
  slug: string,
  userEmail: string,
  { id, ...changes }: DraftChanges & { id: number },
): Promise<ContentDraft> {
  const data = await apiPatch<unknown>(`${base(slug)}${id}/`, {
    email: email(userEmail),
    ...changes,
  })
  return draftSchema.parse(data)
}

export const enhanceSuggestionSchema = z.object({
  id: z.number(),
  tag: z.string(),
  current: z.string(),
  proposed: z.string(),
  reason: z.string().default(''),
})
export type EnhanceSuggestion = z.infer<typeof enhanceSuggestionSchema>

export const enhanceResultSchema = z.object({
  url: z.string(),
  title: z.string().default(''),
  suggestions: z.array(enhanceSuggestionSchema),
  check_passed: z.boolean(),
  check_issues: z.array(z.string()).default([]),
})
export type EnhanceResult = z.infer<typeof enhanceResultSchema>

const ENHANCE_TIMEOUT_MS = 120_000
const CALENDAR_ADD_TIMEOUT_MS = 60_000

/** Page Enhancer: the agent's copy suggestions for one of the brand's live pages (nothing is applied). */
export async function enhancePage(
  slug: string,
  userEmail: string,
  url: string,
): Promise<EnhanceResult> {
  const data = await apiPost<unknown>(
    `/api/analyzer/runs/s/${slug}/content/enhance/`,
    { email: email(userEmail), url },
    // Reading the page, writing and fact-checking takes ~15-30s; the client's default is 10s.
    { signal: AbortSignal.timeout(ENHANCE_TIMEOUT_MS) },
  )
  return enhanceResultSchema.parse(data)
}

export const contentGapSchema = z.object({
  id: z.number(),
  topic: z.string(),
  prompts: z.array(promptSchema),
  status: z.enum(['open', 'drafted', 'dismissed']),
  draft_id: z.number().nullable(),
  created_at: z.string(),
})
export type ContentGap = z.infer<typeof contentGapSchema>

const gapsBase = (slug: string): string => `/api/analyzer/runs/s/${slug}/content/gaps/`
const GAPS_REFRESH_TIMEOUT_MS = 90_000

/** Open content gaps: topics buyers ask AI engines about where the brand isn't named. */
export async function listGaps(
  slug: string,
  userEmail: string,
): Promise<{ gaps: ContentGap[]; refreshedAt: string | null }> {
  const data = await apiGet<unknown>(gapsBase(slug), { params: { email: email(userEmail) } })
  const parsed = z
    .object({ gaps: z.array(contentGapSchema), refreshed_at: z.string().nullable() })
    .parse(data)
  return { gaps: parsed.gaps, refreshedAt: parsed.refreshed_at }
}

/** Rebuild gaps from recent prompt results (groups prompts into topics; takes a few seconds). */
export async function refreshGaps(slug: string, userEmail: string): Promise<ContentGap[]> {
  const data = await apiPost<unknown>(
    `${gapsBase(slug)}refresh/`,
    { email: email(userEmail) },
    { signal: AbortSignal.timeout(GAPS_REFRESH_TIMEOUT_MS) },
  )
  return z.object({ gaps: z.array(contentGapSchema) }).parse(data).gaps
}

export async function dismissGap(slug: string, userEmail: string, id: number): Promise<void> {
  await apiPost<unknown>(`${gapsBase(slug)}${id}/dismiss/`, { email: email(userEmail) })
}

/** Write one page for the gap's topic and prompts (or reopen its existing draft). */
export async function draftGap(slug: string, userEmail: string, id: number): Promise<ContentDraft> {
  const data = await apiPost<unknown>(`${gapsBase(slug)}${id}/draft/`, { email: email(userEmail) })
  return draftSchema.parse(data)
}

export const calendarSchema = z.object({
  start: z.string(),
  days: z.number().default(7),
  today: z.string(),
  entries: z.array(draftSummarySchema),
  /** Planned pages taken off the calendar, waiting for a day. */
  unscheduled: z.array(draftSummarySchema).default([]),
  published: z.number(),
  queued: z.number(),
})
export type ContentCalendar = z.infer<typeof calendarSchema>

const calendarPath = (slug: string): string => `/api/analyzer/runs/s/${slug}/content/calendar/`

/** `days` days from `start` (YYYY-MM-DD; the backend defaults to this Monday). 7 or 42. */
export async function getCalendar(
  slug: string,
  userEmail: string,
  { start, days = 7 }: { start: string | null; days?: number },
): Promise<ContentCalendar> {
  const params: Record<string, string> = { email: email(userEmail), days: String(days) }
  if (start) params.start = start
  return calendarSchema.parse(await apiGet<unknown>(calendarPath(slug), { params }))
}

/** A page to plan: the prompt it answers (or, the older way, a keyword) and its day. */
export interface CalendarEntryInput {
  prompt: string
  scheduled_for: string
  /** The idea (content gap) it comes from: planning it takes the idea off the list. */
  gap_id?: number
}

export async function addCalendarEntry(
  slug: string,
  userEmail: string,
  entry: CalendarEntryInput,
): Promise<ContentDraft> {
  const data = await apiPost<unknown>(
    calendarPath(slug),
    { email: email(userEmail), ...entry },
    { signal: AbortSignal.timeout(CALENDAR_ADD_TIMEOUT_MS) },
  )
  return draftSchema.parse(data)
}

/** Write a queued or failed entry now; `rewrite` also redoes a finished draft (replaces edits). */
export async function writeDraftNow(
  slug: string,
  userEmail: string,
  { id, rewrite = false }: { id: number; rewrite?: boolean },
): Promise<ContentDraft> {
  const data = await apiPost<unknown>(`${base(slug)}${id}/write/`, {
    email: email(userEmail),
    rewrite,
  })
  return draftSchema.parse(data)
}

export async function publishDraft(
  slug: string,
  userEmail: string,
  { id, url }: { id: number; url: string },
): Promise<ContentDraft> {
  const data = await apiPost<unknown>(`${base(slug)}${id}/publish/`, {
    email: email(userEmail),
    url,
  })
  return draftSchema.parse(data)
}

/** Send a finished page to the brand's connected WordPress as a draft post. */
export async function pushDraftToWordpress(
  slug: string,
  userEmail: string,
  id: number,
): Promise<ContentDraft> {
  const data = await apiPost<unknown>(`${base(slug)}${id}/wordpress/`, { email: email(userEmail) })
  return draftSchema.parse(data)
}

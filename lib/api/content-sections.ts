import { z } from 'zod'

import { apiGet, apiPost } from './client'

/**
 * Page Enhancer by section: a brand page read as content sections, each with its
 * format, guardrail, gap and a rewrite whose added phrases are marked.
 * Backed by `/api/analyzer/runs/s/<slug>/content/sections/`.
 */

const segmentSchema = z.object({
  kind: z.enum(['text', 'primary', 'local', 'link']),
  text: z.string(),
  path: z.string().optional(),
})
export type SectionSegment = z.infer<typeof segmentSchema>

const editSchema = z.object({
  block: z.number(),
  current: z.string(),
  proposed: z.string(),
  segments: z.array(segmentSchema),
  /** Why the line should change, in one sentence (scans before this field: empty). */
  why: z.string().optional(),
})
export type SectionEdit = z.infer<typeof editSchema>

const sectionSchema = z.object({
  index: z.number(),
  code: z.string(),
  heading: z.string(),
  format: z.string(),
  format_label: z.string(),
  guardrail: z.string(),
  gap: z.string().default(''),
  blocks: z.array(z.object({ index: z.number(), tag: z.string(), text: z.string() })),
  edits: z.array(editSchema),
  targets_total: z.number(),
  targets_present: z.number(),
  added: z.object({ primary: z.number(), local: z.number(), link: z.number() }),
  /** Open Actions (ids) this section's rewrite fixes. */
  fixes: z.array(z.number()).default([]),
})
export type PageSection = z.infer<typeof sectionSchema>

const referenceIdeaSchema = z.object({
  kind: z.string(),
  title: z.string(),
  where: z.string().default(''),
  why: z.string().default(''),
  /** Sites of the cited pages that do this. */
  evidence: z.array(z.string()).default([]),
  draft: z.string().default(''),
  missing: z.string().default(''),
})
export type ReferenceIdea = z.infer<typeof referenceIdeaSchema>

/** Additions learned from the pages AI engines cite for this page's buyer questions. */
const referencesSchema = z.object({
  prompts: z.array(z.string()).default([]),
  pages: z
    .array(z.object({ url: z.string(), domain: z.string(), title: z.string().default('') }))
    .default([]),
  ideas: z.array(referenceIdeaSchema).default([]),
})
export type PageReferences = z.infer<typeof referencesSchema>

const scanSchema = z.object({
  url: z.string(),
  title: z.string().default(''),
  score: z.number(),
  sections: z.array(sectionSchema),
  check_passed: z.boolean(),
  check_issues: z.array(z.string()).default([]),
  /** Actions no rewrite could fix without facts the brand hasn't given. */
  needs_facts: z.array(z.object({ action_id: z.number(), missing: z.string() })).default([]),
  /** False on scans saved before actions were matched to sections. */
  actions_linked: z.boolean().default(false),
  /** Null on scans saved before reference ideas existed. */
  references: referencesSchema.nullish(),
  /** When this scan ran (ISO). Missing only on very old saves. */
  scanned_at: z.string().nullable().default(null),
})

const auditSchema = scanSchema.extend({
  /** The scan this one replaced, kept so a rescan can be compared with it. */
  previous: scanSchema.nullable().default(null),
})
export type PageSectionAudit = z.infer<typeof auditSchema>

const pageSchema = z.object({
  url: z.string(),
  path: z.string().default(''),
  title: z.string().default(''),
  score: z.number().nullable().default(null),
})
export type SectionPage = z.infer<typeof pageSchema>

/** Reading a page, writing every section and fact-checking takes 20-60s. */
const SCAN_TIMEOUT_MS = 180_000

const base = (slug: string): string => `/api/analyzer/runs/s/${slug}/content/sections/`
const email = (value: string): string => value.toLowerCase().trim()

/** The brand's pages, each with its saved score (null until scanned). */
export async function listSectionPages(slug: string, userEmail: string): Promise<SectionPage[]> {
  const data = await apiGet<unknown>(`${base(slug)}pages/`, {
    params: { email: email(userEmail) },
  })
  return z.object({ pages: z.array(pageSchema) }).parse(data).pages
}

/** The saved section audit for a page, or null if it hasn't been scanned. */
export async function getPageSections(
  slug: string,
  userEmail: string,
  url: string,
): Promise<PageSectionAudit | null> {
  const data = await apiGet<unknown>(base(slug), { params: { email: email(userEmail), url } })
  return z.object({ audit: auditSchema.nullable() }).parse(data).audit
}

/** Scan a page now (one AI call) and return its section audit. */
export async function scanPageSections(
  slug: string,
  userEmail: string,
  url: string,
): Promise<PageSectionAudit> {
  const data = await apiPost<unknown>(
    base(slug),
    { email: email(userEmail), url },
    { signal: AbortSignal.timeout(SCAN_TIMEOUT_MS) },
  )
  return z.object({ audit: auditSchema }).parse(data).audit
}

export const pageFindingSchema = z.object({
  action_id: z.number(),
  title: z.string(),
  description: z.string().default(''),
})
export type PageFinding = z.infer<typeof pageFindingSchema>

/** Open Actions the site analysis found on this page (the same GET as the saved audit). */
export async function getPageFindings(
  slug: string,
  userEmail: string,
  url: string,
): Promise<PageFinding[]> {
  const data = await apiGet<unknown>(base(slug), { params: { email: email(userEmail), url } })
  return z.object({ findings: z.array(pageFindingSchema).default([]) }).parse(data).findings
}

/** Save facts the agent asked for; the next scan and its fact check use them. */
export async function saveOwnerFact(slug: string, userEmail: string, text: string): Promise<void> {
  await apiPost<unknown>(`${base(slug)}facts/`, { email: email(userEmail), text })
}

/** Fetching and cleaning a page the first time takes a few seconds; then it's cached. */
const PREVIEW_TIMEOUT_MS = 30_000

/**
 * A script-free copy of one of the brand's pages (markup and styles only), for the
 * Page Enhancer preview. Shown in a sandboxed frame, so nothing on it can run.
 */
export async function getPagePreview(
  slug: string,
  userEmail: string,
  url: string,
): Promise<string> {
  const data = await apiGet<unknown>(`${base(slug)}preview/`, {
    params: { email: email(userEmail), url },
    signal: AbortSignal.timeout(PREVIEW_TIMEOUT_MS),
  })
  return z.object({ html: z.string() }).parse(data).html
}

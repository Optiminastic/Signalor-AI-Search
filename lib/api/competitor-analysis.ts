import { z } from 'zod'

import { apiGet, apiPost } from './client'

/** The Competitors page and a competitor's detail page (backend: views/competitor_analysis.py). */

const basedOnSchema = z.object({
  answers: z.number(),
  prompts: z.number(),
  engines: z.number(),
  last_checked: z.string().nullable(),
})
export type BasedOn = z.infer<typeof basedOnSchema>

const summaryBrandSchema = z.object({
  /** Null for your own brand. */
  id: z.number().nullable(),
  name: z.string(),
  domain: z.string(),
  naming: z.number(),
  visibility: z.number().nullable(),
  /** Prompts where it is named in more answers than you. */
  ahead_on: z.number(),
})
export type SummaryBrand = z.infer<typeof summaryBrandSchema>

export const competitorSummarySchema = z.object({
  based_on: basedOnSchema,
  you: summaryBrandSchema,
  competitors: z.array(summaryBrandSchema),
  behind_on: z.array(
    z.object({ id: z.number(), text: z.string(), competitor_id: z.number().nullable() }),
  ),
})
export type CompetitorSummary = z.infer<typeof competitorSummarySchema>

const statsSchema = z.object({
  naming: z.number(),
  visibility: z.number().nullable(),
  share_of_voice: z.number().nullable(),
  /** Answers that name it before any other tracked brand. */
  first: z.number(),
  position: z.number().nullable(),
  /** Links to its website. */
  citations: z.number(),
})
export type BrandStats = z.infer<typeof statsSchema>

const sideSchema = statsSchema.extend({ name: z.string(), domain: z.string() })

const answerSchema = z.object({
  id: z.number(),
  prompt: z.number(),
  engine: z.string(),
  checked_at: z.string(),
  text: z.string(),
  /** Each brand's place among the tracked brands the answer names; null when not named. */
  you: z.number().nullable(),
  rival: z.number().nullable(),
})
export type ComparedAnswer = z.infer<typeof answerSchema>

const pageSchema = z.object({
  url: z.string(),
  kind: z.enum(['home', 'guide', 'product', 'tool', 'comparison', 'other']).catch('other'),
  citations: z.number(),
  answers: z.array(z.number()),
  engines: z.array(z.string()),
  prompts: z.array(z.number()),
  your_page: z.string().nullable(),
})
export type RivalPage = z.infer<typeof pageSchema>

export const competitorCompareSchema = z.object({
  based_on: basedOnSchema,
  you: sideSchema,
  rival: sideSchema.extend({ id: z.number() }),
  brands: z.array(
    z.object({
      id: z.number().nullable(),
      name: z.string(),
      visibility: z.number().nullable(),
      share_of_voice: z.number().nullable(),
      citation_share: z.number().nullable(),
    }),
  ),
  trend: z.array(z.object({ date: z.string(), you: statsSchema, rival: statsSchema })),
  prompts: z.array(z.object({ id: z.number(), text: z.string() })),
  answers: z.array(answerSchema),
  pages: z.array(pageSchema),
  total_pages: z.number(),
})
export type CompetitorCompare = z.infer<typeof competitorCompareSchema>

const sourcePageSchema = z.object({
  url: z.string(),
  site: z.string(),
  /** Null while the site is still being sorted into a type. */
  type: z.string().nullable(),
  title: z.string(),
  answers: z.number(),
  you: z.boolean(),
  rival: z.boolean(),
  /** The words around the name; empty when the page only links to the brand. */
  your_quote: z.string(),
  rival_quote: z.string(),
})
export type SourcePage = z.infer<typeof sourcePageSchema>

export const competitorSourcesSchema = z.object({
  /** False until the pages AI cites have been read (with each analysis). */
  ready: z.boolean(),
  opened: z.number(),
  read_at: z.string().nullable(),
  pages: z.array(sourcePageSchema),
})
export type CompetitorSources = z.infer<typeof competitorSourcesSchema>

const auditSideSchema = z.object({
  value: z.number().nullable(),
  pillars: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      score: z.number().nullable(),
      reason: z.string(),
      checks: z.array(
        z.object({ label: z.string(), value: z.number().nullable(), detail: z.string() }),
      ),
    }),
  ),
  pages: z.array(
    z.object({
      url: z.string(),
      title: z.string(),
      loads: z.boolean(),
      issues: z.array(z.string()),
    }),
  ),
  /** Empty when pages were read; else whether the site refused us or just didn't open. */
  unread: z.enum(['', 'blocked', 'failed']),
  /** `allowed` is robots.txt's rule; null when that file couldn't be read. */
  bots: z.array(
    z.object({
      bot: z.string(),
      engine: z.string(),
      access: z.string(),
      allowed: z.boolean().nullable(),
    }),
  ),
  /** The robots.txt lines that shut an AI bot out; empty when none does. */
  robots_rules: z.string(),
  measured_at: z.string().nullable(),
})
export type AuditSide = z.infer<typeof auditSideSchema>

export const competitorAuditSchema = z.object({
  status: z.enum(['none', 'measuring', 'ready', 'failed']),
  you: auditSideSchema.nullable(),
  rival: auditSideSchema.nullable(),
})
export type CompetitorAudit = z.infer<typeof competitorAuditSchema>

const base = (slug: string): string => `/api/analyzer/runs/s/${slug}`

export async function getCompetitorSummary(slug: string, days: number): Promise<CompetitorSummary> {
  return competitorSummarySchema.parse(
    await apiGet<unknown>(`${base(slug)}/competitor-summary/`, { params: { days: String(days) } }),
  )
}

export interface CompareFilter {
  days: number
  /** An engine key; empty for all of them. */
  engine: string
}

export async function getCompetitorCompare(
  slug: string,
  id: number,
  { days, engine }: CompareFilter,
): Promise<CompetitorCompare> {
  return competitorCompareSchema.parse(
    await apiGet<unknown>(`${base(slug)}/competitors/${id}/compare/`, {
      params: { days: String(days), engine: engine || undefined },
    }),
  )
}

export async function getCompetitorSources(slug: string, id: number): Promise<CompetitorSources> {
  return competitorSourcesSchema.parse(
    await apiGet<unknown>(`${base(slug)}/competitors/${id}/sources/`),
  )
}

export async function getCompetitorAudit(slug: string, id: number): Promise<CompetitorAudit> {
  return competitorAuditSchema.parse(
    await apiGet<unknown>(`${base(slug)}/competitors/${id}/site-audit/`),
  )
}

/** Measures the competitor's website, unless there is a result from the last month. */
export async function startCompetitorAudit(slug: string, id: number): Promise<CompetitorAudit> {
  return competitorAuditSchema.parse(
    await apiPost<unknown>(`${base(slug)}/competitors/${id}/site-audit/`),
  )
}

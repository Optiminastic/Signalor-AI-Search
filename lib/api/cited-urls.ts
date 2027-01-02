import { z } from 'zod'

import { apiGet } from './client'

const citedUrlSchema = z.object({
  url: z.string(),
  domain: z.string(),
  title: z.string(),
  // Without a plan the server replaces hidden values with a text; that must not fail the page.
  kind: z.enum(['owned', 'competitor', 'third_party']).catch('third_party'),
  /** Citations in the period. */
  citations: z.number(),
  /** Citations in the previous period of the same length. */
  previous: z.number(),
  /** Answers in the period that cite this page. */
  answers: z.number(),
  /** Null when there were no answers before the period to compare with. */
  status: z.enum(['new', 'increased', 'decreased', 'steady', 'lost']).nullable().catch(null),
  engines: z.array(z.string()),
  /** Up to three prompts whose answers cite this page. */
  prompts: z.array(z.string()),
})

const citedUrlsSchema = z.object({
  days: z.number(),
  compared: z.boolean(),
  summary: z.object({
    citations: z.number(),
    owned: z.number(),
    competitor: z.number(),
    third_party: z.number(),
    /** Cited pages by whose page it is (the numbers above count citations). */
    pages: z.object({ owned: z.number(), competitor: z.number(), third_party: z.number() }),
    urls: z.number(),
    domains: z.number(),
  }),
  /** The most cited outside page of each site, for the top buying prompts. */
  focus: z
    .object({ prompts: z.array(z.string()), urls: z.array(z.string()) })
    .default({ prompts: [], urls: [] }),
  /** Pages cited now or lost since the period before; `urls` lists the first 500. */
  total_rows: z.number(),
  urls: z.array(citedUrlSchema),
})

export type CitedUrl = z.infer<typeof citedUrlSchema>
export type CitedUrls = z.infer<typeof citedUrlsSchema>

/** Every page cited in the brand's tracked AI answers over the last `days`. */
export async function getCitedUrls(slug: string, days: number): Promise<CitedUrls> {
  return citedUrlsSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/cited-urls/?days=${days}`),
  )
}

const pageSignalsSchema = z.object({
  title: z.string(),
  format: z.string(),
  format_label: z.string(),
  /** ISO date the page was last changed or published; null when it shows none. */
  updated: z.string().nullable(),
  age_days: z.number().nullable(),
  /** Words in the HTML as served, before any JavaScript runs. */
  words: z.number(),
  tables: z.number(),
  lists: z.number(),
  questions: z.number(),
  /** Schema types still worth having (retired ones left out). */
  schema: z.array(z.string()),
  noindex: z.boolean(),
})

const citedPageSchema = z.object({
  url: z.string(),
  domain: z.string(),
  domain_type: z.string(),
  /** False when the page could not be read, so only the site-level facts are present. */
  fetched: z.boolean(),
  /** 0-10, null when unknown. */
  authority: z.number().nullable(),
  retrieval: z.object({ allowed: z.array(z.string()), blocked: z.array(z.string()) }),
  signals: pageSignalsSchema.optional(),
  influential_section: z
    .object({
      heading: z.string(),
      snippet: z.string(),
      shared: z.number(),
      kind: z.enum(['section', 'table', 'faq']).default('section'),
    })
    .nullable()
    .optional(),
  /** Share (0-100) of the prompts' topic words the page covers; null when unknown. */
  relevancy: z.number().nullable().default(null),
  /** How much of this whole site the responses cite. */
  site: z.object({ pages: z.number(), citations: z.number() }).nullable().default(null),
  /** The brand's page it is compared with. */
  own_url: z.string().default(''),
  you: pageSignalsSchema.nullable().optional(),
  gaps: z
    .array(
      z.object({ signal: z.string(), theirs: z.string(), yours: z.string(), advice: z.string() }),
    )
    .default([]),
})

export type PageSignals = z.infer<typeof pageSignalsSchema>
export type CitedPage = z.infer<typeof citedPageSchema>

/** Why AI cited one page: its format, freshness and structure, set against the brand's own page. */
export async function inspectCitedPage(
  slug: string,
  url: string,
  engine: string,
): Promise<CitedPage> {
  return citedPageSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/cited-urls/inspect/`, {
      params: { url, ...(engine ? { engine } : {}) },
    }),
  )
}

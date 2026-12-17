import { z } from 'zod'

import { apiGet } from './client'

const citedUrlSchema = z.object({
  url: z.string(),
  domain: z.string(),
  title: z.string(),
  kind: z.enum(['owned', 'competitor', 'third_party']),
  /** Citations in the period. */
  citations: z.number(),
  /** Citations in the previous period of the same length. */
  previous: z.number(),
  /** Answers in the period that cite this page. */
  answers: z.number(),
  /** Null when there were no answers before the period to compare with. */
  status: z.enum(['new', 'increased', 'decreased', 'steady', 'lost']).nullable(),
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

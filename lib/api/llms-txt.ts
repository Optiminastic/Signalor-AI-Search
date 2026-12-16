import { z } from 'zod'

import { apiPost } from './client'

/** An agent-drafted llms.txt for the brand's site. Nothing is published by the backend. */
export const llmsTxtSchema = z.object({
  content: z.string(),
  page_count: z.number().default(0),
  check_passed: z.boolean().default(true),
  check_issues: z.array(z.string()).default([]),
})
export type LlmsTxtDraft = z.infer<typeof llmsTxtSchema>

// Writing from the site's pages and fact-checking takes ~15-40s; the client's default is 10s.
const DRAFT_TIMEOUT_MS = 120_000

export async function draftLlmsTxt(slug: string, email: string): Promise<LlmsTxtDraft> {
  const data = await apiPost<unknown>(
    `/api/analyzer/runs/s/${slug}/content/llms-txt/`,
    { email: email.trim().toLowerCase() },
    { signal: AbortSignal.timeout(DRAFT_TIMEOUT_MS) },
  )
  return llmsTxtSchema.parse(data)
}

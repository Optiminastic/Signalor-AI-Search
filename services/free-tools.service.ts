import { z } from 'zod'

/**
 * Calls for the public free tools (AI crawler checker, llms.txt generator). Both run
 * in this Next.js app's own `/api/tools/*` routes, so no sign-in or backend is needed.
 */

const crawlerRowSchema = z.object({
  bot: z.string(),
  company: z.string(),
  owner: z.string(),
  verdict: z.enum(['allowed', 'partial', 'blocked']),
  group: z.string().nullable(),
  rule: z.string().nullable(),
  blockedPaths: z.array(z.string()),
})

export const crawlerCheckSchema = z.object({
  source: z.enum(['url', 'pasted']),
  domain: z.string().nullable(),
  robotsUrl: z.string().nullable(),
  found: z.boolean(),
  results: z.array(crawlerRowSchema),
})

export const llmsTxtSchema = z.object({
  domain: z.string(),
  content: z.string(),
  pageCount: z.number(),
  usedSitemap: z.boolean(),
})

export type CrawlerCheckRow = z.infer<typeof crawlerRowSchema>
export type CrawlerCheckResult = z.infer<typeof crawlerCheckSchema>
export type LlmsTxtResult = z.infer<typeof llmsTxtSchema>

export type ToolOutcome<T> = { ok: true; data: T } | { ok: false; error: string }

const errorSchema = z.object({ error: z.string() })

export async function postTool<T>(
  path: string,
  body: Record<string, unknown>,
  schema: z.ZodType<T>,
): Promise<ToolOutcome<T>> {
  let res: Response
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    return { ok: false, error: "Couldn't reach the server. Try again." }
  }
  const json: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    const parsed = errorSchema.safeParse(json)
    return {
      ok: false,
      error: parsed.success ? parsed.data.error : 'Something went wrong. Try again.',
    }
  }
  const parsed = schema.safeParse(json)
  return parsed.success
    ? { ok: true, data: parsed.data }
    : { ok: false, error: 'Something went wrong. Try again.' }
}

export type CrawlerCheckInput = { url: string } | { robots: string }

export function checkAiCrawlers(
  input: CrawlerCheckInput,
): Promise<ToolOutcome<CrawlerCheckResult>> {
  return postTool('/api/tools/ai-crawler-check', input, crawlerCheckSchema)
}

export function generateLlmsTxt(url: string): Promise<ToolOutcome<LlmsTxtResult>> {
  return postTool('/api/tools/llms-txt-generator', { url }, llmsTxtSchema)
}

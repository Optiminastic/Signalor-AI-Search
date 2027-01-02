import { z } from 'zod'

import { apiGet } from './client'

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim()
}

/** One part of a running analysis. Parts run at the same time and finish in any order. */
export const liveJobSchema = z.object({
  key: z.enum(['pages', 'links', 'speed', 'access', 'answers', 'report']),
  state: z.enum(['waiting', 'running', 'done', 'failed']),
  fraction: z.number(),
  /** Really counted by the audit; null when that part counts nothing. */
  done: z.number().nullable(),
  total: z.number().nullable(),
})

export type LiveJob = z.infer<typeof liveJobSchema>

/** The brand being analysed, sent to its signed-in owner when asked for. */
export const analysisSetupSchema = z.object({
  brand: z.string(),
  site: z.string(),
  prompts: z.array(z.string()),
  competitors: z.array(z.object({ name: z.string(), domain: z.string() })),
})

export type AnalysisSetup = z.infer<typeof analysisSetupSchema>

/** The newest run's progress, and nothing else. */
export const latestProgressSchema = z.object({
  found: z.boolean(),
  slug: z.string().optional(),
  status: z.string().optional(),
  progress: z.number().optional().default(0),
  /** What the pipeline is doing right now, e.g. "Asking AI engines (3/10)". */
  phase: z.string().optional().default(''),
  /** Empty when the backend can't say (older runs, or the state was lost). */
  jobs: z.array(liveJobSchema).optional().default([]).catch([]),
  setup: analysisSetupSchema.optional().catch(undefined),
})

export type LatestProgress = z.infer<typeof latestProgressSchema>

/**
 * GET /api/analyzer/runs/progress/?email= — the analysing screen's poll.
 *
 * Deliberately not `getRuns`: that returns a page of up to 20 fully serialized
 * runs, each healed through the stale-run guard, to read one integer off the
 * first. At a 3.5s cadence that was the heaviest query in the product.
 */
export async function getLatestProgress(email: string, withSetup = false): Promise<LatestProgress> {
  const data = await apiGet<unknown>('/api/analyzer/runs/progress/', {
    params: { email: normalizeEmail(email), ...(withSetup && { setup: '1' }) },
  })
  return latestProgressSchema.parse(data)
}

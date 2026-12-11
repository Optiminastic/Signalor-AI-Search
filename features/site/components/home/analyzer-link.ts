import { z } from 'zod'

/** The free analyzer, which prefills its form from `?url=`. */
export const ANALYZER_PATH = '/tools/url-analyzer'

const SITE = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?(\/\S*)?$/i

/** What a visitor may type in the hero box: a website, with or without https:// and a path. */
export const siteInputSchema = z
  .string()
  .trim()
  .min(1, 'Enter your website to get a score.')
  .regex(SITE, 'Enter a website like yourbrand.com.')

export type AnalyzerLink = { href: string } | { error: string }

/** The analyzer link for what the visitor typed, or the reason it isn't a website. */
export function analyzerLink(input: string): AnalyzerLink {
  const parsed = siteInputSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Enter a valid website.' }
  return { href: `${ANALYZER_PATH}?url=${encodeURIComponent(parsed.data)}` }
}

import { CHATGPT } from './chatgpt'
import { CLAUDE } from './claude'
import { GEMINI } from './gemini'
import { GOOGLE_AI_MODE } from './google-ai-mode'
import { GOOGLE_AI_OVERVIEWS } from './google-ai-overviews'
import { PERPLEXITY } from './perplexity'
import type { TrackerEngine, TrackerSlug } from './types'

export type * from './types'

/** Tab order on the pages, matching the brief. */
export const TRACKER_ENGINES: readonly TrackerEngine[] = [
  CHATGPT,
  GOOGLE_AI_MODE,
  GOOGLE_AI_OVERVIEWS,
  PERPLEXITY,
  GEMINI,
  CLAUDE,
]

export const TRACKER_BASE_PATH = '/ai-visibility-tracker'

export function trackerPath(slug: TrackerSlug): string {
  return `${TRACKER_BASE_PATH}/${slug}`
}

export function findTracker(slug: string): TrackerEngine | undefined {
  return TRACKER_ENGINES.find(engine => engine.slug === slug)
}

/** Splits `**bold**` markers into alternating plain and bold runs. */
export function boldRuns(text: string): Array<{ text: string; bold: boolean }> {
  return text
    .split('**')
    .map((part, index) => ({ text: part, bold: index % 2 === 1 }))
    .filter(run => run.text.length > 0)
}

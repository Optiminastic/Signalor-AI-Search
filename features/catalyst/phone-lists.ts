/** The rows of the phone pages. Pure: no React. */
import { engineLogo } from '@/features/catalyst/engine-logos'
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { latestPerEngine } from '@/features/catalyst/prompt-trend'
import type { CitedUrls } from '@/lib/api/cited-urls'

/** What the server puts in place of a value an account without a plan may not see. */
const HIDDEN = 'Upgrade to see this'

/** The rows with real values, and how many the server hid (it keeps the first three). */
export function openRows<T>(rows: T[], text: (row: T) => string): { shown: T[]; hidden: number } {
  const shown = rows.filter(row => text(row) !== HIDDEN)
  return { shown, hidden: rows.length - shown.length }
}

export interface PromptAnswers {
  id: number
  prompt: string
  engines: { key: string; label: string; named: boolean }[]
  named: number
  /** AIs whose answer the server hid. */
  hidden: number
}

/** One prompt with whether each AI's latest answer names the brand. */
export function promptAnswers(prompt: TrackedPrompt): PromptAnswers {
  const { shown, hidden } = openRows(prompt.results, r => r.engine)
  const engines = latestPerEngine(shown)
    .filter(r => engineLogo(r.engine) !== null)
    .map(r => ({ key: r.engine, label: r.engineLabel, named: r.mentioned }))
  return {
    id: prompt.id,
    prompt: prompt.prompt,
    engines,
    named: engines.filter(e => e.named).length,
    hidden,
  }
}

/** The prompts that have answers, none of which names the brand. */
export function missingFrom(prompts: TrackedPrompt[]): PromptAnswers[] {
  return prompts
    .map(promptAnswers)
    .filter(p => p.engines.length > 0 && p.named === 0 && p.hidden === 0)
}

/** "www.acme.com/blog/post" for a link: no https, no tracking part, no last slash. */
export function readableLink(url: string): string {
  return url
    .replace(/^https?:\/\//i, '')
    .replace(/[?#].*$/, '')
    .replace(/\/$/, '')
}

/** "13% of links go to your site", from the same counts as Citation share. */
export function citedNote(summary: CitedUrls['summary'] | undefined): string {
  if (!summary?.citations) return ''
  const share = Math.round((summary.owned / summary.citations) * 100)
  return `${share}% of links go to your site`
}

import { z } from 'zod'

import { csvCell } from '@/features/catalyst/components/tasks/detail/action-page-model'

/** What the analysis read on each page, for the findings where that is the problem itself. */
const evidenceSchema = z.object({
  field: z.enum(['title', 'description', 'status']),
  values: z.array(z.object({ url: z.string(), value: z.string().default('') })).min(1),
  /** New texts written earlier for this finding. */
  rewrites: z.record(z.string(), z.string()).default({}),
})

export interface PageTexts {
  field: 'title' | 'description' | 'status'
  current: Record<string, string>
  rewrites: Record<string, string>
}

/** The pages' current texts, or null when this finding has none (or an older analysis). */
export function pageTextsOf(evidence: unknown): PageTexts | null {
  const parsed = evidenceSchema.safeParse(evidence)
  if (!parsed.success) return null
  const { field, values, rewrites } = parsed.data
  return { field, current: Object.fromEntries(values.map(v => [v.url, v.value])), rewrites }
}

interface Wording {
  one: string
  many: string
  /** The length search results show in full. */
  min: number
  max: number
}

export const WORDING: Record<'title' | 'description', Wording> = {
  title: { one: 'title', many: 'titles', min: 20, max: 60 },
  description: { one: 'summary', many: 'summaries', min: 90, max: 160 },
}

export type Fit = 'short' | 'good' | 'long'

/** Whether a text shows in full in search results, counted as people see characters. */
export function fitOf(text: string, { min, max }: Wording): Fit {
  const length = [...text.trim()].length
  if (length < min) return 'short'
  return length > max ? 'long' : 'good'
}

/** The selected pages with the old and the new text, for whoever updates the site. */
export function textsCsv(
  pages: readonly string[],
  current: Record<string, string>,
  proposed: Record<string, string>,
): string {
  const rows = pages.map(url =>
    [url, current[url] ?? '', proposed[url] ?? ''].map(csvCell).join(','),
  )
  return ['"Page URL","Current","New"', ...rows].join('\r\n')
}

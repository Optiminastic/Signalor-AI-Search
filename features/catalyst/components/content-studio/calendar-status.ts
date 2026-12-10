import type { DraftSummary } from '@/lib/api/content-drafts'

/** One dot colour per status, shared by the month pills, week cards and the legend. */
export const STATUS_DOT: Record<DraftSummary['status'], string> = {
  queued: 'bg-[#e0a028]',
  generating: 'bg-[var(--cat-ink-3)]',
  ready: 'bg-[#4f7cff]',
  published: 'bg-[#2fbe7e]',
  failed: 'bg-[#e5484d]',
}

export const STATUS_LABEL: Record<DraftSummary['status'], string> = {
  queued: 'Queued',
  generating: 'Writing',
  ready: 'Ready',
  published: 'Published',
  failed: 'Failed',
}

export const LEGEND_ORDER: DraftSummary['status'][] = [
  'queued',
  'generating',
  'ready',
  'published',
  'failed',
]

const STAGE_LABEL = {
  awareness: 'Awareness',
  evaluation: 'Evaluation',
  decision: 'Decision',
} as const

/** The buying stage most of the keyword's searchers are in, e.g. "Evaluation 40%". */
export function leadStage(funnel: DraftSummary['funnel']): string | null {
  const entries = (Object.keys(STAGE_LABEL) as (keyof typeof STAGE_LABEL)[])
    .map(key => [key, funnel[key] ?? 0] as const)
    .filter(([, value]) => value > 0)
  if (entries.length === 0) return null
  const [key, value] = entries.reduce((a, b) => (b[1] > a[1] ? b : a))
  return `${STAGE_LABEL[key]} ${value}%`
}

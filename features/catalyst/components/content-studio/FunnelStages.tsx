'use client'

import type { ContentDraft } from '@/lib/api/content-drafts'

/** Buying stages, in funnel order. Marketing shorthand in the tooltip. */
const STAGES = [
  { key: 'awareness', label: 'Awareness', short: 'TOFU', hint: 'Learning about the topic' },
  { key: 'evaluation', label: 'Evaluation', short: 'MOFU', hint: 'Comparing options' },
  { key: 'decision', label: 'Decision', short: 'BOFU', hint: 'Ready to choose or buy' },
] as const

/** Share of the keyword's searchers in each buying stage; the biggest one is emphasised. */
export function FunnelStages({ funnel }: { funnel: ContentDraft['funnel'] }): JSX.Element {
  const values = STAGES.map(s => funnel[s.key] ?? null)
  if (values.every(v => v === null)) {
    return <span className="text-[13px] font-medium text-[var(--cat-ink)]">—</span>
  }
  const top = Math.max(...values.map(v => v ?? 0))
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      {STAGES.map((s, i) => {
        const value = values[i] ?? 0
        const lead = value === top
        return (
          <span
            key={s.key}
            title={`${s.short}: ${s.hint}`}
            className={`text-[12px] tabular-nums ${lead ? 'font-semibold text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]'}`}
          >
            {s.label} {value}%
          </span>
        )
      })}
    </div>
  )
}

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import type { ActionCitation } from '@/features/catalyst/signals/signals-types'
import { shortDay } from '@/features/catalyst/signals/signals-view-model'

/** The tracked prompts whose AI answers cited this action's page: engine, prompt, date. */
export function CitationList({ citations }: { citations: ActionCitation[] }): JSX.Element {
  if (citations.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--cat-card-border)] p-3 text-[12.5px] text-[var(--cat-ink-3)]">
        No tracked prompt has cited this page yet. Citations only count for the exact page an action
        produced.
      </p>
    )
  }
  return (
    <ul className="divide-y divide-[var(--cat-card-border)] rounded-xl border border-[var(--cat-card-border)]">
      {citations.map(c => (
        <li key={`${c.engine}-${c.prompt}`} className="flex items-center gap-2.5 px-3 py-2">
          <EngineLogo name={c.engine} size={16} />
          <span
            className="min-w-0 flex-1 truncate text-[12.5px] text-[var(--cat-ink)]"
            title={c.prompt}
          >
            “{c.prompt}”
          </span>
          <span className="shrink-0 text-[11.5px] text-[var(--cat-ink-3)] tabular-nums">
            {c.engine} · {shortDay(c.at)}
          </span>
        </li>
      ))}
    </ul>
  )
}

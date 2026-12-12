'use client'

import { SowChip } from '@/features/catalyst/components/agent/SowChip'
import { DraftStatusBadge } from '@/features/catalyst/components/content-studio/DraftStatusBadge'
import { DataState } from '@/features/catalyst/components/DataState'
import { useDraftList } from '@/hooks/useContentDrafts'
import type { DraftSummary } from '@/lib/api/content-drafts'

function promptsCell(d: DraftSummary): string {
  if (d.prompt_count === 0) return '—'
  if (d.prompts_answered === null) return `${d.prompt_count} prompts`
  return `Answers ${d.prompts_answered} of ${d.prompt_count}`
}

function DraftRow({ d, onOpen }: { d: DraftSummary; onOpen: (id: number) => void }): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-border-soft)]">
      <td className="px-4 py-2.5 text-[13px] font-medium text-[var(--cat-ink)]">
        <span className="inline-flex flex-wrap items-center gap-1.5">
          {d.title || d.topic}
          {d.in_sow && <SowChip />}
        </span>
      </td>
      <td className="hidden px-4 py-2.5 text-[12px] text-[var(--cat-ink-3)] md:table-cell">
        {d.topic}
      </td>
      <td className="px-4 py-2.5 text-[12px] whitespace-nowrap text-[var(--cat-ink-2)]">
        {promptsCell(d)}
      </td>
      <td className="px-4 py-2.5">
        <DraftStatusBadge status={d.status} />
      </td>
      <td className="px-4 py-2.5 text-right">
        <button
          type="button"
          onClick={() => onOpen(d.id)}
          className="inline-flex h-7 items-center rounded-md border border-[var(--cat-border)] px-2.5 text-[11px] font-medium whitespace-nowrap text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)]"
        >
          {d.status === 'ready' ? 'Review draft' : 'Open'}
        </button>
      </td>
    </tr>
  )
}

/** Every page the agent has written for this brand, newest first. */
export function DraftsTable({ onOpen }: { onOpen: (id: number) => void }): JSX.Element {
  const { drafts, isLoading, isError } = useDraftList()
  return (
    <section className="cat-card-edge overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <h2 className="px-4 py-2.5 text-[12px] font-semibold text-[var(--cat-ink)]">
        Generated drafts
      </h2>
      <DataState
        isLoading={isLoading}
        isError={isError}
        isEmpty={drafts.length === 0}
        emptyTitle="No drafts yet"
        emptyHint="Start one from a content gap above, or with “Draft with Agent” on a Content action."
      >
        <table className="w-full">
          <thead>
            <tr className="text-left text-[10px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase">
              <th className="px-4 py-2">Draft</th>
              <th className="hidden px-4 py-2 md:table-cell">Topic</th>
              <th className="px-4 py-2">Prompts</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {drafts.map(d => (
              <DraftRow key={d.id} d={d} onOpen={onOpen} />
            ))}
          </tbody>
        </table>
      </DataState>
    </section>
  )
}

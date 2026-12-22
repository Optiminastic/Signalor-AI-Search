'use client'

import { toast } from 'sonner'

import { formatVolume } from '@/features/catalyst/components/content-studio/draft-page'
import { DataState } from '@/features/catalyst/components/DataState'
import { draftErrorMessage } from '@/hooks/useContentDrafts'
import { useContentGaps, useGapActions } from '@/hooks/useContentGaps'
import type { ContentGap } from '@/lib/api/content-drafts'
import { Loader2, RefreshCw } from '@/lib/icons'

const SMALL_OUTLINE =
  'inline-flex h-7 items-center gap-1 rounded-md border border-[var(--cat-border)] px-2.5 text-[11px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:opacity-50'
const SMALL_RED =
  'inline-flex h-7 items-center gap-1 rounded-md border border-[#e04a3d] px-2.5 text-[11px] font-medium text-[#c53f34] transition-colors hover:bg-[rgba(224,74,61,0.08)] disabled:opacity-50'

interface GapRowProps {
  gap: ContentGap
  busy: boolean
  onDraft: (id: number) => void
  onDismiss: (id: number) => void
}

function GapRow({ gap, busy, onDraft, onDismiss }: GapRowProps): JSX.Element {
  const n = gap.prompts.length
  const total = gap.prompts.reduce((sum, p) => sum + (p.volume ?? 0), 0)
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-[var(--cat-ink)]">{gap.topic}</p>
        <details className="mt-0.5">
          <summary className="cursor-pointer text-[12px] text-[var(--cat-ink-3)]">
            {n} tracked {n === 1 ? 'prompt' : 'prompts'} where AI answers don’t name you
            {total > 0 && ` · ${formatVolume(total)} searches`}
          </summary>
          <ul className="mt-1 list-disc pl-5 text-[12px] text-[var(--cat-ink-2)]">
            {gap.prompts.map(p => (
              <li key={p.text}>
                {p.text}
                {p.volume !== null && (
                  <span className="ml-1.5 text-[var(--cat-ink-3)] tabular-nums">
                    {formatVolume(p.volume)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </details>
      </div>
      <button type="button" onClick={() => onDraft(gap.id)} disabled={busy} className={SMALL_RED}>
        New draft
      </button>
      <button
        type="button"
        onClick={() => onDismiss(gap.id)}
        disabled={busy}
        className={SMALL_OUTLINE}
      >
        Dismiss
      </button>
    </li>
  )
}

function SectionHeader({ refreshedAt }: { refreshedAt: string | null }): JSX.Element {
  const { refresh } = useGapActions()
  const onRefresh = (): void =>
    refresh.mutate(undefined, {
      onError: err => toast.error(draftErrorMessage(err, 'Could not find gaps. Please try again.')),
    })
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cat-border-soft)] px-4 py-2.5">
      <h2 className="flex-1 text-[12px] font-semibold text-[var(--cat-ink)]">
        Content gaps
        <span className="ml-2 font-normal text-[var(--cat-ink-3)]">
          {refreshedAt
            ? `Updated ${new Date(refreshedAt).toLocaleDateString()}`
            : 'Not checked yet'}
        </span>
      </h2>
      <button
        type="button"
        onClick={onRefresh}
        disabled={refresh.isPending}
        className={SMALL_OUTLINE}
      >
        {refresh.isPending ? (
          <Loader2 size={11} className="animate-spin" />
        ) : (
          <RefreshCw size={11} />
        )}
        {refresh.isPending ? 'Finding gaps…' : 'Find gaps'}
      </button>
    </div>
  )
}

/** Uncovered tracked prompts grouped into topics; each can become one new page. */
export function GapsSection({ onDrafted }: { onDrafted: (draftId: number) => void }): JSX.Element {
  const { gaps, refreshedAt, isLoading, isError } = useContentGaps()
  const { draft, dismiss } = useGapActions()
  const onDraft = (id: number): void =>
    draft.mutate(id, {
      onSuccess: d => onDrafted(d.id),
      onError: err => toast.error(draftErrorMessage(err, 'Could not start the draft.')),
    })
  return (
    <section className="cat-card-edge overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <SectionHeader refreshedAt={refreshedAt} />
      <DataState
        isLoading={isLoading}
        isError={isError}
        isEmpty={gaps.length === 0}
        emptyTitle={refreshedAt ? 'No open gaps' : 'Find your content gaps'}
        emptyHint={
          refreshedAt
            ? 'Every tracked prompt answered recently names you, or you’ve handled the rest.'
            : 'Click “Find gaps” to group the tracked prompts where AI answers don’t name you into page topics.'
        }
      >
        <ul className="divide-y divide-[var(--cat-border-soft)]">
          {gaps.map(g => (
            <GapRow
              key={g.id}
              gap={g}
              busy={draft.isPending || dismiss.isPending}
              onDraft={onDraft}
              onDismiss={id => dismiss.mutate(id)}
            />
          ))}
        </ul>
      </DataState>
    </section>
  )
}

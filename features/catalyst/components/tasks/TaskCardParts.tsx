import { TransitionLink } from '@/components/TransitionLink'
import { useTaskFix } from '@/features/catalyst/components/autofix/AutoFixContext'
import { AutoFixControl } from '@/features/catalyst/components/autofix/AutoFixControl'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { sourceOf } from '@/features/catalyst/task-source'
import { useBrandPath } from '@/hooks/useBrandPath'
import { Check, MessageSquare } from '@/lib/icons'

/** Tiny provenance mark: which system measured this task into existence. */
export function SourceMark({
  source,
  findingCode,
}: {
  source: string
  findingCode?: string
}): JSX.Element | null {
  const meta = sourceOf(source, findingCode ?? '')
  if (!meta) return null
  return (
    <span
      title={`Source: ${meta.label}`}
      className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[var(--cat-ink-3)]"
    >
      <BrandFavicon domain={meta.domain} name={meta.label} color="#e04a3d" size={12} />
      {meta.label}
    </span>
  )
}

interface ActionCellProps {
  recommendationId?: number
  findingCode?: string
  done: boolean
}

/**
 * Auto-fix when the agent can do it, otherwise say plainly that it is manual.
 *
 * A finished action offers neither. Availability of auto-fix and whether the
 * work is still outstanding are two different questions, and this cell used to
 * ask only the first, so a completed action sat in the Done tab with a live
 * "Auto fix" button, inviting the user to redo work they had already done.
 */
export function ActionCell({ recommendationId, findingCode, done }: ActionCellProps): JSX.Element {
  // Hooks run before any early return: `done` must not change hook order.
  const fix = useTaskFix(recommendationId, findingCode)

  if (done) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1e8a5c]">
        <Check size={13} strokeWidth={2.6} />
        Done
      </span>
    )
  }
  if (!fix) {
    return (
      <span className="inline-flex items-center rounded-md border border-[var(--cat-border)] px-2 py-1 text-[12px] font-medium text-[var(--cat-ink-2)]">
        Do it yourself
      </span>
    )
  }
  return <AutoFixControl state={fix.state} onFix={fix.onFix} />
}

/** Jump straight to the tracked prompt a task targets.
 *
 * Only rendered for prompt-derived tasks: every other card would point nowhere.
 * Stops propagation so it opens the prompt rather than the task detail page. */
export function PromptLink({ promptTrackId }: { promptTrackId: number }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <TransitionLink
      href={brandPath(`prompt-tracker/${promptTrackId}`)}
      onClick={e => e.stopPropagation()}
      className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--cat-ink-2)] underline-offset-2 hover:text-[var(--cat-ink)] hover:underline"
    >
      <MessageSquare size={12} />
      View prompt
    </TransitionLink>
  )
}

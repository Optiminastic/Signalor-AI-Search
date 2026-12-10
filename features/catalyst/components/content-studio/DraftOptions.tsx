'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import { useCalendarActions } from '@/hooks/useContentCalendar'
import { draftErrorMessage, useSaveDraft } from '@/hooks/useContentDrafts'
import type { ContentDraft } from '@/lib/api/content-drafts'
import { Loader2, RefreshCw } from '@/lib/icons'

const LINK =
  'inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:opacity-50'

function FaqSwitch({ draft, busy }: { draft: ContentDraft; busy: boolean }): JSX.Element {
  const save = useSaveDraft(draft.id)
  const toggle = (): void =>
    save.mutate(
      { include_faq: !draft.include_faq },
      { onError: err => toast.error(draftErrorMessage(err, 'Could not change the FAQs.')) },
    )
  const unavailable = !draft.has_faq && !draft.include_faq
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-[var(--cat-ink-2)]">
      <input
        type="checkbox"
        checked={draft.include_faq}
        onChange={toggle}
        disabled={busy || save.isPending}
        className="size-3.5 accent-[#e04a3d]"
      />
      Include FAQs
      {unavailable && <span className="text-[var(--cat-ink-3)]">(rewrite to generate them)</span>}
    </label>
  )
}

function RewriteButton({ draft, busy }: { draft: ContentDraft; busy: boolean }): JSX.Element {
  const { rewrite } = useCalendarActions()
  const [confirming, setConfirming] = useState(false)
  const go = (): void =>
    rewrite.mutate(draft.id, {
      onError: err => toast.error(draftErrorMessage(err, 'Could not start the rewrite.')),
    })
  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} disabled={busy} className={LINK}>
        <RefreshCw size={12} />
        Rewrite with new format
      </button>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-[12px] text-[var(--cat-ink-2)]">
      This replaces your edits.
      <button
        type="button"
        onClick={go}
        disabled={rewrite.isPending}
        className={`${LINK} text-[#c53f34]`}
      >
        {rewrite.isPending && <Loader2 size={12} className="animate-spin" />}
        Rewrite
      </button>
      <button type="button" onClick={() => setConfirming(false)} className={LINK}>
        Cancel
      </button>
    </span>
  )
}

/** Page options: FAQs on or off, and rewriting the draft in the current format. */
export function DraftOptions({
  draft,
  dirty,
}: {
  draft: ContentDraft
  dirty: boolean
}): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cat-border-soft)] pt-3">
      <FaqSwitch draft={draft} busy={dirty} />
      <RewriteButton draft={draft} busy={dirty} />
    </div>
  )
}

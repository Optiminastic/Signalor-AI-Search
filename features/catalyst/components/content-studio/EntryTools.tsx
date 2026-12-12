'use client'

import { useState } from 'react'

import { canMove } from '@/features/catalyst/components/content-studio/calendar-dnd'
import type { DraftSummary } from '@/lib/api/content-drafts'
import { Inbox, Trash2 } from '@/lib/icons'

const TOOL =
  'inline-flex size-6 items-center justify-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:outline-2 focus-visible:outline-[#e04a3d]'

function ConfirmDelete({ onYes, onNo }: { onYes: () => void; onNo: () => void }): JSX.Element {
  return (
    <span className="inline-flex items-center gap-1 text-[11px]">
      <button
        type="button"
        onClick={onYes}
        autoFocus
        className="h-6 rounded-md bg-[#e5484d] px-1.5 font-medium text-white hover:bg-[#d43c41] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#e5484d]"
      >
        Delete
      </button>
      <button
        type="button"
        onClick={onNo}
        className="h-6 rounded-md px-1.5 font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]"
      >
        Keep
      </button>
    </span>
  )
}

/** "Back to ideas" (take it off the calendar) and delete, with a one-step confirm. */
export function EntryTools({
  e,
  onUnschedule,
  onDelete,
}: {
  e: DraftSummary
  onUnschedule?: (id: number) => void
  onDelete: (id: number) => void
}): JSX.Element | null {
  const [confirming, setConfirming] = useState(false)
  if (e.status === 'generating') return null
  if (confirming) {
    return <ConfirmDelete onYes={() => onDelete(e.id)} onNo={() => setConfirming(false)} />
  }
  return (
    <span className="inline-flex items-center">
      {onUnschedule && canMove(e) && e.status !== 'ready' && (
        <button
          type="button"
          onClick={() => onUnschedule(e.id)}
          className={TOOL}
          aria-label="Move back to ideas"
          title="Move back to ideas"
        >
          <Inbox size={13} />
        </button>
      )}
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`${TOOL} hover:text-[#c53f34]`}
        aria-label="Delete"
        title="Delete"
      >
        <Trash2 size={13} />
      </button>
    </span>
  )
}

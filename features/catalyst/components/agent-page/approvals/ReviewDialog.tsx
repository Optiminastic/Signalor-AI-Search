'use client'

import { useEffect, useRef, type MouseEvent } from 'react'

import { ActionReview } from '@/features/catalyst/components/agent-page/approvals/ActionReview'

interface ReviewDialogProps {
  orgSlug: string
  actionId: string
  onClose: () => void
}

/**
 * One draft opened for review over the chat: the same screen as in Approvals (read
 * the exact draft, edit, approve, reject), so the owner decides without leaving the
 * conversation. A native dialog: it traps focus and closes on Escape by itself.
 */
export function ReviewDialog({ orgSlug, actionId, onClose }: ReviewDialogProps): JSX.Element {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])
  // A click on the dimmed area lands on the dialog element itself, not on its content.
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
    if (event.target === dialog.current) dialog.current.close()
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Review draft"
      onClose={onClose}
      onClick={closeOnBackdrop}
      className="m-auto max-h-[88dvh] w-[min(760px,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl border border-[var(--cat-border)] bg-[var(--cat-canvas)] p-0 text-[var(--cat-ink)] backdrop:bg-black/45"
    >
      <div className="p-4 sm:p-5">
        <ActionReview
          orgSlug={orgSlug}
          actionId={actionId}
          onBack={() => dialog.current?.close()}
        />
      </div>
    </dialog>
  )
}

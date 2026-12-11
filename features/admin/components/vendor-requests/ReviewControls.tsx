'use client'

import { useState, useTransition, type ReactNode } from 'react'

import { reviewVendorItemAction } from '@/features/admin/lib/actions'

/** Approve (delivers the order when it's published) or send back with a note for the vendor. */
export function ReviewControls({
  slug,
  requestId,
  itemId,
  canApprove,
}: {
  slug: string
  requestId: number
  itemId: number
  canApprove: boolean
}): ReactNode {
  const [note, setNote] = useState('')
  const [sendingBack, setSendingBack] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  const decide = (decision: 'approve' | 'send_back'): void =>
    start(async () => {
      const res = await reviewVendorItemAction(slug, requestId, itemId, decision, note.trim())
      setError(res.error)
      if (!res.error) setSendingBack(false)
    })

  return (
    <div className="space-y-1.5">
      {sendingBack ? (
        <div className="flex flex-col gap-1.5">
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={2}
            maxLength={1000}
            placeholder="What should the vendor fix?"
            className="field text-[12px]"
            aria-label="Note for the vendor"
          />
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={pending || !note.trim()}
              className="btn btn-sm"
              onClick={() => decide('send_back')}
            >
              Send back
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setSendingBack(false)}>
              Back
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={pending || !canApprove}
            title={
              canApprove ? undefined : "Waiting for the vendor to mark it published or can't-do"
            }
            className="btn btn-sm btn-solid"
            onClick={() => decide('approve')}
          >
            Approve
          </button>
          <button
            type="button"
            disabled={pending}
            className="btn btn-sm"
            onClick={() => setSendingBack(true)}
          >
            Send back
          </button>
        </div>
      )}
      {error ? (
        <p role="alert" className="text-danger text-[12px]">
          {error}
        </p>
      ) : null}
    </div>
  )
}

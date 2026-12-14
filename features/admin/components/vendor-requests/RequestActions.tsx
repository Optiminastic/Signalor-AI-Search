'use client'

import { useState, useTransition, type ReactNode } from 'react'

import {
  cancelVendorRequestAction,
  newVendorLinkAction,
  type ShareState,
} from '@/features/admin/lib/actions'

import { ShareResult } from './ShareResult'

/** New link (old one stops working) and cancel, for an open request. */
export function RequestActions({
  slug,
  id,
  canEmail,
}: {
  slug: string
  id: number
  canEmail: boolean
}): ReactNode {
  const [shared, setShared] = useState<ShareState | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  const link = (sendEmail: boolean): void =>
    start(async () => {
      const res = await newVendorLinkAction(slug, id, sendEmail)
      if (res.error) setError(res.error)
      else setShared(res)
    })

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={pending} className="btn btn-sm" onClick={() => link(false)}>
          New link
        </button>
        {canEmail ? (
          <button
            type="button"
            disabled={pending}
            className="btn btn-sm"
            onClick={() => link(true)}
          >
            New link and email it
          </button>
        ) : null}
        {confirming ? (
          <>
            <span className="text-ink-2 text-[13px]">
              Cancel this request? The link stops working.
            </span>
            <button
              type="button"
              disabled={pending}
              className="btn btn-sm text-danger"
              onClick={() =>
                start(async () => {
                  const res = await cancelVendorRequestAction(slug, id)
                  if (res.error) setError(res.error)
                  setConfirming(false)
                })
              }
            >
              Yes, cancel
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setConfirming(false)}>
              Keep
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-sm" onClick={() => setConfirming(true)}>
            Cancel request
          </button>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-danger text-[12px]">
          {error}
        </p>
      ) : null}
      {shared?.link ? <ShareResult link={shared.link} emailed={shared.emailed} /> : null}
    </div>
  )
}

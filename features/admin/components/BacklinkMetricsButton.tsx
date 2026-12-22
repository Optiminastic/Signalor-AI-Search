'use client'

import { useState, useTransition, type ReactNode } from 'react'

import { refreshBacklinkMetricsAction, type RefreshState } from '@/features/admin/lib/actions'

/** Starts a DataForSEO lookup for this vendor's domains with missing or old data. */
export function BacklinkMetricsButton({
  vendor,
  stale,
  running,
}: {
  vendor: string
  stale: number
  running: boolean
}): ReactNode {
  const [pending, start] = useTransition()
  const [state, setState] = useState<RefreshState | null>(null)
  const busy = pending || running || Boolean(state?.ok)
  const label = pending
    ? 'Starting…'
    : running || state?.ok
      ? 'Checking…'
      : `Check ${stale.toLocaleString('en-US')} domains`

  return (
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <button
        type="button"
        disabled={busy || stale === 0}
        onClick={() => start(async () => setState(await refreshBacklinkMetricsAction(vendor)))}
        className="btn btn-solid"
      >
        {stale === 0 && !running ? 'All checked' : label}
      </button>
      {state?.error ? (
        <p role="alert" className="text-danger text-[12px]">
          {state.error}
        </p>
      ) : null}
      {state?.message ? (
        <p role="status" className="text-ink-3 max-w-[320px] text-[12px] sm:text-right">
          {state.message}
        </p>
      ) : null}
    </div>
  )
}

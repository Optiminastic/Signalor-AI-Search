'use client'

import { useIsPlatformViewer, useViewAsActions, useViewAsOwner } from '@/hooks/usePlatformViewer'
import { Eye } from '@/lib/icons'

/** Shown on every dashboard page while staff view a customer's account. */
export function ViewAsBanner(): JSX.Element | null {
  const owner = useViewAsOwner()
  const isViewer = useIsPlatformViewer()
  const { exit } = useViewAsActions()
  if (!owner) return null
  return (
    <div
      role="status"
      className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-hover)] px-3 py-2 text-[13px] text-[var(--cat-ink)]"
    >
      <Eye size={15} aria-hidden className="shrink-0 text-[var(--cat-ink-2)]" />
      <span>
        Viewing <strong className="font-semibold">{owner}</strong>&apos;s account. Read-only:
        changes are blocked.
      </span>
      <button
        type="button"
        onClick={exit}
        className="ml-auto rounded-md border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-2.5 py-1 text-[12.5px] font-medium transition-colors hover:bg-[var(--cat-card-border)]"
      >
        {isViewer ? 'Back to all customers' : 'Exit'}
      </button>
    </div>
  )
}

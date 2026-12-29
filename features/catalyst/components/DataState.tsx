import type { ReactNode } from 'react'

import { Loader2 } from '@/lib/icons'

interface DataStateProps {
  isLoading: boolean
  isError?: boolean
  isEmpty?: boolean
  emptyTitle?: string
  emptyHint?: string
  /** The card's own loading shape; without it, a spinner. */
  skeleton?: ReactNode
  children: ReactNode
}

function Centered({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="flex min-h-[200px] flex-1 flex-col items-center justify-center gap-2 text-center">
      {children}
    </div>
  )
}

/** The card's own skeleton, or a spinner when it has none. */
function Loading({ skeleton }: { skeleton?: ReactNode }): JSX.Element {
  if (skeleton) {
    return (
      <>
        <span role="status" className="sr-only">
          Loading
        </span>
        {skeleton}
      </>
    )
  }
  return (
    <Centered>
      <Loader2 className="h-5 w-5 animate-spin text-[var(--cat-ink-3)]" />
      <p className="text-[13px] text-[var(--cat-ink-3)]">Loading…</p>
    </Centered>
  )
}

/**
 * Shared loading / error / empty wrapper for catalyst pages. Renders `children`
 * only when data is present — replacing the old hardcoded fallbacks.
 */
export function DataState({
  isLoading,
  isError,
  isEmpty,
  emptyTitle = 'No data yet',
  emptyHint = 'Run an analysis for this project to populate this page.',
  skeleton,
  children,
}: DataStateProps): JSX.Element {
  if (isLoading) return <Loading skeleton={skeleton} />
  if (isError) {
    return (
      <Centered>
        <p className="text-[13px] font-medium text-[var(--cat-ink)]">Couldn’t load data</p>
        <p className="max-w-sm text-[12px] text-[var(--cat-ink-3)]">
          The backend didn’t respond. Check that the analysis API is reachable and try again.
        </p>
      </Centered>
    )
  }
  if (isEmpty) {
    return (
      <Centered>
        <p className="text-[13px] font-medium text-[var(--cat-ink)]">{emptyTitle}</p>
        <p className="max-w-sm text-[12px] text-[var(--cat-ink-3)]">{emptyHint}</p>
      </Centered>
    )
  }
  return <>{children}</>
}

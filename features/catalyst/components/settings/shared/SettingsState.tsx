import type { ReactNode } from 'react'

import { SectionUnavailable } from '@/components/profile/section-state'

interface SettingsStateProps {
  /** What failed to load, e.g. "invoices". */
  what: string
  isError: boolean
  /** Undefined while the first request is still running. */
  ready: boolean
  /** The section's own loading shape; without it, three bars. */
  skeleton?: ReactNode
  children: ReactNode
}

/** Loading bars, a plain "couldn't load" note, or the content. Never shows made-up values. */
export function SettingsState({
  what,
  isError,
  ready,
  skeleton,
  children,
}: SettingsStateProps): JSX.Element {
  if (ready) return <>{children}</>
  if (isError) {
    return (
      <div className="px-5 pb-4">
        <SectionUnavailable what={what} />
      </div>
    )
  }
  if (skeleton) {
    return (
      <div role="status" aria-label={`Loading ${what}`}>
        {skeleton}
      </div>
    )
  }
  return (
    <div className="space-y-2.5 px-5 pb-5" role="status" aria-label={`Loading ${what}`}>
      {['w-full', 'w-4/5', 'w-3/5'].map(width => (
        <div
          key={width}
          className={`h-4 animate-pulse rounded bg-[var(--cat-hover)] motion-reduce:animate-none ${width}`}
        />
      ))}
    </div>
  )
}

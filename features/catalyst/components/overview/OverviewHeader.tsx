'use client'

import { useCompletedRuns } from '@/hooks/useCompletedRuns'

const DATE = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

/** Page title and when the numbers were last measured. */
export function OverviewHeader(): JSX.Element {
  const { runs } = useCompletedRuns()
  const latest = runs[0]
  return (
    <header className="flex flex-col gap-1 pt-1 pb-2">
      <h1 className="text-[22px] font-medium tracking-tight text-[var(--cat-ink)]">Overview</h1>
      {latest && (
        <p className="text-[13px] text-[var(--cat-ink-3)]">
          Last analysed {DATE.format(new Date(latest.created_at))}
        </p>
      )}
    </header>
  )
}

'use client'

import { WindowsTable } from '@/features/catalyst/components/outcomes/WindowsTable'
import type { SignalAction } from '@/features/catalyst/signals/signals-types'
import { useActionWindows } from '@/hooks/useActionWindows'

const NOTE = 'text-[12px] text-[var(--cat-ink-3)]'

/** The action's signals before vs after it went live, as daily averages. */
export function BeforeAfter({ action }: { action: SignalAction }): JSX.Element {
  const { rows, isLoading, isError } = useActionWindows(action)
  if (isLoading) return <p className={NOTE}>Loading…</p>
  if (isError) return <p className={NOTE}>Couldn’t load the before and after for this action.</p>
  if (rows.length === 0) return <p className={NOTE}>Measured once the action is live.</p>
  return (
    <div className="flex flex-col gap-1.5">
      <WindowsTable rows={rows} />
      <p className={NOTE}>
        Daily averages: the 30 days before it went live, then each window after. “-” means the
        window hasn’t passed yet or the signal isn’t measured.
      </p>
    </div>
  )
}

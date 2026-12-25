'use client'

import { useAgentAccess } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { AppWriteCard } from '@/features/catalyst/components/agent-page/app-writes/AppWriteCard'
import { useAppWrites } from '@/hooks/useAppWrites'

interface PendingAppWritesProps {
  orgSlug: string
  /** Also show the latest decided changes under the waiting ones (the Approvals page). */
  withHistory?: boolean
}

const HISTORY_SHOWN = 5

/**
 * The changes the Agent proposed in connected apps: the ones waiting for the owner,
 * each with Approve and Reject. Shows nothing when there is nothing to decide.
 */
export function PendingAppWrites(props: PendingAppWritesProps): JSX.Element | null {
  const { orgSlug, withHistory = false } = props
  const writes = useAppWrites(orgSlug)
  const access = useAgentAccess()
  const shown = withHistory
    ? [...writes.pending, ...writes.decided.slice(0, HISTORY_SHOWN)]
    : writes.pending
  if (shown.length === 0) return null
  return (
    <section aria-label="Changes to your connected apps" className="flex flex-col gap-2">
      <h3 className="text-[12px] text-[var(--cat-ink-3)]">
        Changes to your connected apps{writes.pending.length > 0 ? ', waiting for you' : ''}
      </h3>
      {shown.map(write => (
        <AppWriteCard
          key={write.id}
          write={write}
          canDecide={access === 'owner'}
          busy={writes.busyId === write.id}
          onDecide={writes.decide}
        />
      ))}
      {writes.error && (
        <p role="alert" className="text-primary-ink text-[12px]">
          {writes.error}
        </p>
      )}
    </section>
  )
}

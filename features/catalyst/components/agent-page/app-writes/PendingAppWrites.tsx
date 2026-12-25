'use client'

import {
  useAgentAccess,
  useAskAgent,
} from '@/features/catalyst/components/agent-page/AgentUiContext'
import { AppWriteCard } from '@/features/catalyst/components/agent-page/app-writes/AppWriteCard'
import { useAppWrites } from '@/hooks/useAppWrites'
import type { AppWrite } from '@/lib/api/agent-mode-app-writes'

interface PendingAppWritesProps {
  orgSlug: string
  /** Also show the latest decided changes under the waiting ones (the Approvals page). */
  withHistory?: boolean
}

const HISTORY_SHOWN = 5

/** What the Agent is told when a refused change is handed back: the app's own error, in the owner's voice. */
function fixRequest(write: AppWrite): string {
  return `The change "${write.summary}" was refused by ${write.toolkit}: ${write.error} Check it with get_app_writes, correct the arguments and propose it again.`
}

/**
 * The changes the Agent proposed in connected apps: the ones waiting for the owner,
 * each with Approve and Reject. Shows nothing when there is nothing to decide.
 */
export function PendingAppWrites(props: PendingAppWritesProps): JSX.Element | null {
  const { orgSlug, withHistory = false } = props
  const writes = useAppWrites(orgSlug)
  const access = useAgentAccess()
  const ask = useAskAgent()
  const shown = withHistory
    ? [...writes.pending, ...writes.decided.slice(0, HISTORY_SHOWN)]
    : writes.pending
  if (shown.length === 0) return null
  return (
    <section aria-label="Changes to your connected apps" className="flex flex-col gap-2">
      <h3 className="text-[12px] text-[var(--cat-ink-3)]">
        Changes to your connected apps{writes.pending.length > 0 ? ', waiting for you' : ''}
      </h3>
      {shown.map(item => (
        <AppWriteCard
          key={item.id}
          write={item}
          canDecide={access === 'owner'}
          busy={writes.busyId === item.id}
          onDecide={writes.decide}
          onFix={ask ? write => ask(fixRequest(write)) : undefined}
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

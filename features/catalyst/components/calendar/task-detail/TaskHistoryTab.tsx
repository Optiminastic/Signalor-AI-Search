import { ActionTimeline } from '@/features/catalyst/components/agent-page/approvals/ActionTimeline'
import type { TaskFlow } from '@/lib/api/agent-mode-task-flow'

/** History: the draft's own timeline (written, approved, sent), when the task has one. */
export function TaskHistoryTab({ flow }: { flow: TaskFlow | null }): JSX.Element {
  if (!flow?.action) {
    return (
      <p className="rounded-2xl bg-[var(--cat-canvas)] px-4 py-10 text-center text-[13px] text-[var(--cat-ink-3)]">
        No draft yet. Its history shows here once the agent writes one.
      </p>
    )
  }
  return <ActionTimeline kind={flow.action.kind} timeline={flow.action.timeline} decisions={[]} />
}

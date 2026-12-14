'use client'

import { channelMeta, dayLabel, typeLine } from '@/features/catalyst/calendar/calendar-model'
import { ActionTimeline } from '@/features/catalyst/components/agent-page/approvals/ActionTimeline'
import { FlowLog } from '@/features/catalyst/components/calendar/FlowLog'
import { FlowNextStep, type FlowLinks } from '@/features/catalyst/components/calendar/FlowNextStep'
import { FlowStepper } from '@/features/catalyst/components/calendar/FlowStepper'
import { TaskStatusPill } from '@/features/catalyst/components/calendar/TaskStatusPill'
import { SideSheet } from '@/features/catalyst/components/SideSheet'
import { useTaskFlow } from '@/hooks/useTaskFlow'
import type { PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import type { TaskFlow } from '@/lib/api/agent-mode-task-flow'

const SECTION = 'text-[11px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase'

interface TaskFlowSheetProps {
  orgSlug: string
  taskId: number
  links: FlowLinks
  busy: boolean
  onSetStatus: (taskId: number, status: PlanTaskChoice) => void
  onClose: () => void
}

type FlowBodyProps = Pick<TaskFlowSheetProps, 'links' | 'busy' | 'onSetStatus'> & { flow: TaskFlow }

function SheetHeader({ flow }: { flow: TaskFlow | null }): JSX.Element {
  const channel = channelMeta(flow?.task.channel ?? '')
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[12px] text-[var(--cat-ink-3)]">
        <span
          aria-hidden
          className="size-1.5 rounded-full"
          style={{ backgroundColor: channel.color }}
        />
        {flow
          ? `${typeLine(flow.task.channel)} · ${dayLabel(flow.task.scheduledFor)}`
          : channel.label}
      </p>
      <p className="truncate text-[15px] font-semibold text-[var(--cat-ink)]">
        {flow?.task.title ?? 'Task'}
      </p>
    </div>
  )
}

function WorkingBanner(): JSX.Element {
  return (
    <p
      role="status"
      className="flex items-center gap-2 rounded-xl bg-[#e04a3d]/[0.07] px-3 py-2 text-[13px] font-medium text-[var(--cat-ink)]"
    >
      <span className="relative flex size-2.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#e04a3d] opacity-60" />
        <span className="relative inline-flex size-2.5 rounded-full bg-[#e04a3d]" />
      </span>
      <span className="cat-agent-shimmer">The agent is working on this now</span>
    </p>
  )
}

function FlowBody({ flow, links, busy, onSetStatus }: FlowBodyProps): JSX.Element {
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-6 p-5">
      {flow.working && <WorkingBanner />}
      <div className="flex flex-wrap items-center gap-2">
        <TaskStatusPill status={flow.task.status} />
        {flow.task.target && (
          <span className="text-[12.5px] text-[var(--cat-ink-2)]">{flow.task.target}</span>
        )}
      </div>
      {flow.task.rationale && (
        <p className="text-[13px] text-[var(--cat-ink-2)]">{flow.task.rationale}</p>
      )}
      <FlowNextStep flow={flow} links={links} busy={busy} onSetStatus={onSetStatus} />
      <section aria-label="Flow" className="flex flex-col gap-3">
        <h4 className={SECTION}>Flow</h4>
        <FlowStepper stages={flow.stages} note={flow.note} working={flow.working} />
      </section>
      {flow.action && (
        <ActionTimeline kind={flow.action.kind} timeline={flow.action.timeline} decisions={[]} />
      )}
      <section aria-label="Agent log" className="flex flex-col gap-3">
        <h4 className={SECTION}>Agent log</h4>
        <FlowLog entries={flow.log} />
      </section>
    </div>
  )
}

/** A task's full flow: where it is, whether the agent is on it now, and everything that happened. */
export function TaskFlowSheet(props: TaskFlowSheetProps): JSX.Element {
  const { orgSlug, taskId, onClose, ...step } = props
  const { flow, isLoading, error } = useTaskFlow(orgSlug, taskId)
  return (
    <SideSheet label="Task flow" header={<SheetHeader flow={flow} />} onClose={onClose}>
      {isLoading && <p className="p-5 text-[13px] text-[var(--cat-ink-3)]">Loading…</p>}
      {error && <p className="p-5 text-[13px] text-[var(--cat-ink-3)]">{error}</p>}
      {flow && <FlowBody flow={flow} {...step} />}
    </SideSheet>
  )
}

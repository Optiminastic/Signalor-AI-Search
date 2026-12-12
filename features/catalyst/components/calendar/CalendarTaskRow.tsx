'use client'

import Link from 'next/link'

import {
  channelMeta,
  isOwnerTask,
  skipChoice,
  typeLine,
} from '@/features/catalyst/calendar/calendar-model'
import { TaskStatusPill } from '@/features/catalyst/components/calendar/TaskStatusPill'
import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'
import type { PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

interface CalendarTaskRowProps {
  task: CalendarTask
  busy: boolean
  /** Agent mode, where drafts are reviewed and approved. */
  agentHref: string
  onSetStatus: (taskId: number, status: PlanTaskChoice) => void
  /** Opens the task's flow (stages, draft history, agent log). */
  onOpen: (taskId: number) => void
}

type OwnerActionsProps = Pick<CalendarTaskRowProps, 'task' | 'busy' | 'onSetStatus'>

/** A website fix is the owner's to do: mark it done, or dismiss it. */
function OwnerActions({ task, busy, onSetStatus }: OwnerActionsProps): JSX.Element {
  const button = `${CONTROL_CHIP} disabled:opacity-60`
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => onSetStatus(task.id, 'done')}
        className={button}
      >
        Mark done
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onSetStatus(task.id, 'skipped')}
        className={button}
      >
        Dismiss
      </button>
    </>
  )
}

function TaskAction({
  task,
  busy,
  agentHref,
  onSetStatus,
}: CalendarTaskRowProps): JSX.Element | null {
  if (task.status === 'awaiting_approval') {
    return (
      <Link href={agentHref} className={CONTROL_CHIP}>
        Review draft
      </Link>
    )
  }
  if (isOwnerTask(task.channel) && task.status === 'planned') {
    return <OwnerActions task={task} busy={busy} onSetStatus={onSetStatus} />
  }
  const choice = skipChoice(task.status)
  if (choice === null) return null
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => onSetStatus(task.id, choice)}
      className={`${CONTROL_CHIP} disabled:opacity-60`}
    >
      {choice === 'skipped' ? 'Skip' : 'Restore'}
    </button>
  )
}

function WorkingBadge(): JSX.Element {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#e04a3d]/10 px-2 py-0.5 text-[11.5px] font-medium text-[var(--cat-ink)]">
      <span className="size-1.5 animate-pulse rounded-full bg-[#e04a3d]" aria-hidden />
      Working now
    </span>
  )
}

interface TaskSummaryProps {
  task: CalendarTask
  onOpen: (taskId: number) => void
}

/** What the task is, why, and where it points; the title opens its flow. */
function TaskSummary({ task, onOpen }: TaskSummaryProps): JSX.Element {
  const channel = channelMeta(task.channel)
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--cat-ink-3)]">
        <span
          aria-hidden
          className="size-1.5 rounded-full"
          style={{ backgroundColor: channel.color }}
        />
        {typeLine(task.channel)}
      </span>
      <button
        type="button"
        onClick={() => onOpen(task.id)}
        className="self-start text-left text-[13.5px] font-medium text-[var(--cat-ink)] underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
      >
        {task.title}
      </button>
      {task.rationale && (
        <span className="text-[12.5px] text-[var(--cat-ink-2)]">{task.rationale}</span>
      )}
      {task.targetUrl && (
        <a
          href={task.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="truncate text-[12px] text-[var(--cat-ink-3)] underline-offset-2 hover:underline"
        >
          {task.targetUrl}
        </a>
      )}
    </div>
  )
}

/** One task in the selected day's list: what it is, why, its status and what the owner can do. */
export function CalendarTaskRow(props: CalendarTaskRowProps): JSX.Element {
  const { task } = props
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
      <TaskSummary task={task} onOpen={props.onOpen} />
      <div className="flex shrink-0 items-center gap-2">
        {task.working ? <WorkingBadge /> : <TaskStatusPill status={task.status} />}
        <TaskAction {...props} />
      </div>
    </li>
  )
}

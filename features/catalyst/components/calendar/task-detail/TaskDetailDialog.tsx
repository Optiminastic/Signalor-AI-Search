'use client'

import { useEffect } from 'react'
import { createPortal } from 'react-dom'

import { typeLine } from '@/features/catalyst/calendar/calendar-model'
import { shortDayLabel } from '@/features/catalyst/calendar/calendar-view-model'
import type { FlowLinks } from '@/features/catalyst/components/calendar/FlowNextStep'
import { TaskDetailBody } from '@/features/catalyst/components/calendar/task-detail/TaskDetailBody'
import { useTaskFlow } from '@/hooks/useTaskFlow'
import type { PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'
import { ArrowLeft, X } from '@/lib/icons'

interface TaskDetailDialogProps {
  orgSlug: string
  /** The task as the calendar has it: shown at once, before the live flow arrives. */
  task: CalendarTask
  links: FlowLinks
  busy: boolean
  onSetStatus: (taskId: number, status: PlanTaskChoice) => void
  onClose: () => void
}

const ICON_BUTTON =
  'grid size-8 shrink-0 place-items-center rounded-lg text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

/** Escape closes; the page behind stops scrolling while the dialog is open. */
function useDialogKeys(onClose: () => void): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])
}

function TopBar({ task, onClose }: Pick<TaskDetailDialogProps, 'task' | 'onClose'>): JSX.Element {
  return (
    <div className="flex items-center gap-2 border-b border-[var(--cat-border)] px-4 py-3">
      <button
        type="button"
        aria-label="Back to the calendar"
        onClick={onClose}
        className={ICON_BUTTON}
      >
        <ArrowLeft size={16} />
      </button>
      <p className="flex min-w-0 flex-1 items-center gap-2 text-[13.5px] text-[var(--cat-ink)]">
        <span className="truncate">{shortDayLabel(task.scheduledFor)}</span>
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-[#e04a3d]" />
        <span className="truncate">{typeLine(task.channel)}</span>
      </p>
      <button type="button" aria-label="Close" onClick={onClose} className={ICON_BUTTON}>
        <X size={16} />
      </button>
    </div>
  )
}

/** A task in full: what it is, its flow, its history, and what the agent is doing on it now. */
export function TaskDetailDialog(props: TaskDetailDialogProps): JSX.Element | null {
  const { orgSlug, task, onClose } = props
  const { flow, isLoading, error } = useTaskFlow(orgSlug, task.id)
  useDialogKeys(onClose)
  // Only ever rendered from a click, so this is a pure SSR guard.
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className="cat-scrim fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      {/* Clicking outside closes it; Escape does the same from the keyboard (useDialogKeys). */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={task.title}
        className="cat-rise relative flex max-h-[92vh] w-[min(1100px,100%)] flex-col overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] shadow-2xl"
      >
        <TopBar task={task} onClose={onClose} />
        <TaskDetailBody
          {...props}
          task={flow?.task ?? task}
          flow={flow}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>,
    document.body,
  )
}

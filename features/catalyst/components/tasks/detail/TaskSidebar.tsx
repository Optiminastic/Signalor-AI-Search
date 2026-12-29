'use client'

import { useState, type ReactNode } from 'react'

import { TaskAutoFixPanel } from '@/features/catalyst/components/tasks/detail/TaskAutoFixPanel'
import { formatStatus, formatTaskDate } from '@/features/catalyst/tasks-data'
import type { TaskAutoFix } from '@/hooks/useTaskAutoFix'
import type { TaskDetail } from '@/hooks/useTaskDetail'
import { BadgeCheck, ChevronDown } from '@/lib/icons'

/**
 * A sidebar block: a floating chevron + label, content in an inset card.
 *
 * The heading sits on the canvas and the body is boxed, so the rail reads as a
 * stack of distinct answers rather than one long ribbon of text. Border-only
 * insets were tried first and vanished on the dark canvas — the fill is what
 * makes them hold, and it matches the surface the evidence panel uses.
 */
function Block({
  title,
  children,
  defaultOpen = true,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
}): JSX.Element {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="group flex w-full items-center gap-1.5 text-left"
      >
        <ChevronDown
          size={15}
          className={`text-[var(--cat-ink-3)] transition-transform ${open ? '' : '-rotate-90'}`}
        />
        <span className="text-[13.5px] font-semibold text-[var(--cat-ink)] group-hover:text-[var(--cat-ink-2)]">
          {title}
        </span>
      </button>
      {open && (
        <div className="cat-card-edge mt-2 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-3">
          {children}
        </div>
      )}
    </section>
  )
}

interface FactProps {
  label: string
  children: ReactNode
}

function Fact({ label, children }: FactProps): JSX.Element {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-[var(--cat-ink-2)]">{label}</span>
      <span className="text-right font-medium text-[var(--cat-ink)]">{children}</span>
    </div>
  )
}

/** The lift this action is worth, once it has been measured by a re-analysis. */
function liftLabel(task: TaskDetail): string {
  if (task.measuredLift === null) return 'Measured after you verify'
  const sign = task.measuredLift > 0 ? '+' : ''
  return `${sign}${task.measuredLift} pts`
}

/**
 * What changes as you work: the lift, where it stands, who has it, and when it
 * was found and proven fixed. It carries a heading because the card holds five
 * different facts, unlike a pair of dates that explain themselves.
 */
function ImpactAndProgress({ task }: { task: TaskDetail }): JSX.Element {
  return (
    <div className="cat-card-edge flex flex-col gap-2.5 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4 text-[13px]">
      <h2 className="text-[12px] font-semibold tracking-wide text-[var(--cat-ink-2)] uppercase">
        Impact and progress
      </h2>
      <Fact label="Potential lift">{liftLabel(task)}</Fact>
      <Fact label="Status">{formatStatus(task.status)}</Fact>
      <Fact label="Assignee">{task.assigneeEmail || 'Unassigned'}</Fact>
      <Fact label="Identified">{task.createdAt ? formatTaskDate(task.createdAt) : 'Unknown'}</Fact>
      <Fact label="Verified">
        {task.verifiedAt ? (
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck size={13} className="text-[#1e8a5c]" />
            {formatTaskDate(task.verifiedAt)}
          </span>
        ) : (
          <span className="text-[var(--cat-ink-3)]">Not yet</span>
        )}
      </Fact>
    </div>
  )
}

/**
 * The right rail: state, the agent, and history.
 *
 * Ordered by how often it is needed rather than by how much of it there is —
 * the auto-fix agent sits high because it is the thing that acts, and the
 * verification history sits last because it is only read after the fact.
 */
export function TaskSidebar({ task, fix }: { task: TaskDetail; fix: TaskAutoFix }): JSX.Element {
  return (
    <aside className="flex flex-col gap-4">
      <ImpactAndProgress task={task} />
      {/* Gated here, not just inside the panel: a null panel would still leave
          the block's heading and empty card stranded in the rail. */}
      {fix.visible && (
        <Block title="Auto-fix">
          <TaskAutoFixPanel fix={fix} />
        </Block>
      )}
      {task.verificationMessage && (
        <Block title="Activity" defaultOpen={false}>
          <p className="text-[12.5px] leading-relaxed text-[var(--cat-ink-2)]">
            {task.verificationMessage}
          </p>
        </Block>
      )}
    </aside>
  )
}

'use client'

import type { ReactNode } from 'react'

import {
  activityOf,
  liftLabel,
} from '@/features/catalyst/components/tasks/detail/action-page-model'
import { TaskAutoFixPanel } from '@/features/catalyst/components/tasks/detail/TaskAutoFixPanel'
import { TaskStatusSelect } from '@/features/catalyst/components/tasks/detail/TaskStatusSelect'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { formatTaskDate } from '@/features/catalyst/tasks-data'
import { useTaskAssign } from '@/hooks/useTaskAssign'
import type { TaskAutoFix } from '@/hooks/useTaskAutoFix'
import type { TaskDetail } from '@/hooks/useTaskDetail'
import { BadgeCheck } from '@/lib/icons'

function Panel({ title, children }: { title: string; children: ReactNode }): JSX.Element {
  return (
    <section className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5">
      <h2 className="mb-3 text-[14px] font-semibold text-[var(--cat-ink)]">{title}</h2>
      {children}
    </section>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3 text-[13px]">
      <dt className="text-[var(--cat-ink-2)]">{label}</dt>
      <dd className="min-w-0 text-right font-medium text-[var(--cat-ink)]">{children}</dd>
    </div>
  )
}

/** Who has it. A choice for an agency's admin, plain text for everyone else. */
function Assignee({ task }: { task: TaskDetail }): JSX.Element {
  const { people, assign } = useTaskAssign(task.id)
  const current = task.assigneeEmail
  if (people.length === 0) return <>{current || 'Unassigned'}</>
  const values = current && !people.includes(current) ? [current, ...people] : people
  return (
    <ToolbarSelect
      label="Assignee"
      value={current}
      options={[
        { value: '', label: 'Unassigned' },
        ...values.map(value => ({ value, label: value })),
      ]}
      onChange={assign}
    />
  )
}

function Verified({ at }: { at: string }): JSX.Element {
  if (!at) return <span className="font-normal text-[var(--cat-ink-3)]">Not yet</span>
  return (
    <span className="inline-flex items-center gap-1.5">
      <BadgeCheck size={14} className="text-[#1e8a5c]" aria-hidden />
      {formatTaskDate(at)}
    </span>
  )
}

function ImpactAndProgress({ task }: { task: TaskDetail }): JSX.Element {
  return (
    <Panel title="Impact and progress">
      <dl className="flex flex-col gap-3">
        <Fact label="Score gain">
          {liftLabel(task) ?? (
            <span className="font-normal text-[var(--cat-ink-3)]">After you verify</span>
          )}
        </Fact>
        <Fact label="Status">
          <TaskStatusSelect task={task} />
        </Fact>
        <Fact label="Assignee">
          <Assignee task={task} />
        </Fact>
        <Fact label="Found">{task.createdAt ? formatTaskDate(task.createdAt) : 'Unknown'}</Fact>
        <Fact label="Last verified">
          <Verified at={task.verifiedAt} />
        </Fact>
      </dl>
    </Panel>
  )
}

/** What has happened so far, from the action's own record. */
function Activity({ task }: { task: TaskDetail }): JSX.Element | null {
  const entries = activityOf(task)
  if (entries.length === 0) return null
  return (
    <Panel title="Activity">
      <ol className="flex flex-col gap-2.5">
        {entries.map(entry => (
          <li key={entry.text} className="flex gap-2.5 text-[12.5px] leading-relaxed">
            <span
              aria-hidden
              className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--cat-ink-3)]"
            />
            <span className="min-w-0 text-[var(--cat-ink-2)]">
              {entry.date && (
                <span className="font-semibold text-[var(--cat-ink)]">{entry.date}: </span>
              )}
              {entry.text}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  )
}

/** The right side: where the action stands, the fix Signalor.ai can make, and its history. */
export function TaskSidebar({ task, fix }: { task: TaskDetail; fix: TaskAutoFix }): JSX.Element {
  return (
    <aside className="flex flex-col gap-4">
      <ImpactAndProgress task={task} />
      {fix.visible && (
        <Panel title="Auto-fix with Signalor.ai">
          <TaskAutoFixPanel fix={fix} />
        </Panel>
      )}
      <Activity task={task} />
    </aside>
  )
}

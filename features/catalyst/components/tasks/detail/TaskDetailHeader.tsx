'use client'

import type { ReactNode } from 'react'

import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { liftLabel } from '@/features/catalyst/components/tasks/detail/action-page-model'
import { TaskShareMenu } from '@/features/catalyst/components/tasks/detail/TaskShareMenu'
import { TaskStatusSelect } from '@/features/catalyst/components/tasks/detail/TaskStatusSelect'
import { sourceOf } from '@/features/catalyst/task-source'
import {
  formatEffort,
  formatTaskDate,
  humanizeTerm,
  isTaskDone,
  isTaskStarted,
} from '@/features/catalyst/tasks-data'
import { useAgentMutations } from '@/hooks/useAgentPlan'
import type { TaskAutoFix } from '@/hooks/useTaskAutoFix'
import type { TaskDetail } from '@/hooks/useTaskDetail'
import { useTaskVerify } from '@/hooks/useTaskVerify'
import { BadgeCheck, Check, Loader2, Play, Timer, Zap } from '@/lib/icons'

const CHIP = 'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium'
const PLAIN_CHIP = `${CHIP} bg-[var(--cat-hover)] text-[var(--cat-ink-2)]`

const PRIORITY_CHIP: Record<string, string> = {
  critical: 'bg-[#E5484D]/12 text-[#c53f34] dark:text-[#ff8f86]',
  high: 'bg-[#E5484D]/12 text-[#c53f34] dark:text-[#ff8f86]',
  medium: 'bg-[#F6B93B]/15 text-[#8a6108] dark:text-[#F6B93B]',
  low: 'bg-[#2FBE7E]/12 text-[#1e7a50] dark:text-[#2FBE7E]',
}

function Chips({ task }: { task: TaskDetail }): JSX.Element {
  const source = sourceOf(task.source, task.findingCode)
  const effort = formatEffort(task.effort)
  const priority = humanizeTerm(task.priority)
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <TaskStatusSelect task={task} />
      {task.pillar && <span className={PLAIN_CHIP}>{humanizeTerm(task.pillar)}</span>}
      {source && (
        <span className={PLAIN_CHIP} title={source.detail}>
          <SiteFavicon domain={source.domain} size={13} />
          {source.label}
        </span>
      )}
      {priority && (
        <span className={`${CHIP} ${PRIORITY_CHIP[task.priority] ?? PRIORITY_CHIP.low}`}>
          {priority} priority
        </span>
      )}
      {/* An unmeasured effort has no chip: a dash reads as broken data. */}
      {effort !== '—' && (
        <span className={PLAIN_CHIP} title="Hands-on time to do it yourself">
          <Timer size={12} aria-hidden />
          {humanizeTerm(effort)}
        </span>
      )}
    </div>
  )
}

/** What fixing it is worth. A number only once a verified fix was measured, never a promise. */
function ImpactBox({ task }: { task: TaskDetail }): JSX.Element {
  const lift = liftLabel(task)
  return (
    <div className="shrink-0 rounded-xl border border-[#2FBE7E]/35 bg-[#2FBE7E]/10 px-4 py-3 sm:text-right">
      <p className="text-[11px] font-semibold text-[#1e7a50] dark:text-[#2FBE7E]">Score impact</p>
      <p className="mt-0.5 text-[17px] leading-tight font-bold text-[#1e7a50] dark:text-[#2FBE7E]">
        {lift ?? `${humanizeTerm(task.priority) || 'Not rated'}`}
      </p>
      <p className="mt-0.5 text-[11.5px] text-[var(--cat-ink-2)]">
        {lift ? 'Measured after the fix' : 'Points measured after you verify'}
      </p>
    </div>
  )
}

interface ActionButtonProps {
  task: TaskDetail
  fix: TaskAutoFix
}

/** The one thing to do next: let Signalor.ai fix it, start it, or say it is done. */
function NextStepButton({ task, fix }: ActionButtonProps): JSX.Element | null {
  const { setStatus, busyActionId } = useAgentMutations()
  if (isTaskDone(task.status)) return null
  if (fix.visible && fix.connected && (fix.phase === 'idle' || fix.phase === 'failed')) {
    return (
      <PrimaryButton icon={Zap} onClick={fix.run}>
        {fix.phase === 'failed' ? 'Retry auto-fix' : 'Auto-fix this'}
      </PrimaryButton>
    )
  }
  const started = isTaskStarted(task.status)
  return (
    <PrimaryButton
      icon={started ? Check : Play}
      disabled={busyActionId === task.id}
      onClick={() => setStatus(task.id, started ? 'completed' : 'in_progress')}
    >
      {started ? 'Mark complete' : 'Start this fix'}
    </PrimaryButton>
  )
}

/** Stays available after "complete": checking the live site is what proves the fix landed. */
function VerifyButton({ task }: { task: TaskDetail }): JSX.Element | null {
  const { verify, verifying } = useTaskVerify(task.id)
  if (task.status === 'verified' || task.status === 'dismissed') return null
  return (
    <button
      type="button"
      disabled={verifying}
      onClick={verify}
      title="Checks your live site again to confirm the fix is there"
      className={PLAN_OUTLINE_BUTTON}
    >
      {verifying ? (
        <Loader2 size={14} className="animate-spin" aria-hidden />
      ) : (
        <BadgeCheck size={14} aria-hidden />
      )}
      {verifying ? 'Checking...' : 'Verify live'}
    </button>
  )
}

function Controls({
  children,
  verifiedAt,
}: {
  children: ReactNode
  verifiedAt: string
}): JSX.Element {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--cat-border)] pt-4">
      {children}
      <span className="ml-auto text-[12px] text-[var(--cat-ink-3)]">
        Last verified: {verifiedAt ? formatTaskDate(verifiedAt) : 'Not yet'}
      </span>
    </div>
  )
}

/** The action in one card: what is wrong, what it is worth, and what to do next. */
export function TaskDetailHeader({ task, fix }: ActionButtonProps): JSX.Element {
  return (
    <header className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-[22px] leading-tight font-bold tracking-tight text-balance text-[var(--cat-ink)]">
            {task.title}
          </h1>
          <Chips task={task} />
        </div>
        <ImpactBox task={task} />
      </div>
      <Controls verifiedAt={task.verifiedAt}>
        <NextStepButton task={task} fix={fix} />
        <VerifyButton task={task} />
        <TaskShareMenu task={task} />
      </Controls>
    </header>
  )
}

'use client'

import { useParams } from 'next/navigation'

import { TransitionLink } from '@/components/TransitionLink'
import { DataState } from '@/features/catalyst/components/DataState'
import { NumberedSection } from '@/features/catalyst/components/tasks/detail/NumberedSection'
import { TaskAffectedPages } from '@/features/catalyst/components/tasks/detail/TaskAffectedPages'
import { TaskDescriptionBody } from '@/features/catalyst/components/tasks/detail/TaskDescriptionCard'
import { TaskDetailHeader } from '@/features/catalyst/components/tasks/detail/TaskDetailHeader'
import { TaskFixGuideBody } from '@/features/catalyst/components/tasks/detail/TaskFixGuide'
import { TaskSidebar } from '@/features/catalyst/components/tasks/detail/TaskSidebar'
import { TaskStepsBody } from '@/features/catalyst/components/tasks/detail/TaskStepsCard'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useTaskAutoFix, type TaskAutoFix } from '@/hooks/useTaskAutoFix'
import { useTaskDetail, type TaskDetail } from '@/hooks/useTaskDetail'
import { ChevronLeft } from '@/lib/icons'

/** Back link for the states where there is no action to head. */
function BackToActions(): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <TransitionLink
      href={brandPath('actions')}
      className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:text-[var(--cat-ink)]"
    >
      <ChevronLeft size={14} />
      All actions
    </TransitionLink>
  )
}

/** "13 pages affected", or nothing when the finding names no page. */
function pagesMeta(count: number): string | undefined {
  if (count === 0) return undefined
  return `${count} ${count === 1 ? 'page' : 'pages'} affected`
}

/** Step 1: what the check found, which pages it is on, and why it matters. */
function WhatWeFound({ task }: { task: TaskDetail }): JSX.Element {
  return (
    <NumberedSection
      step={1}
      id="found"
      title="What we found"
      meta={pagesMeta(task.affectedPages.length)}
    >
      <TaskAffectedPages pages={task.affectedPages} />
      <div className="mt-4 border-t border-[var(--cat-border)] pt-3">
        <h3 className="mb-1.5 text-[13px] font-semibold text-[var(--cat-ink)]">Why it matters</h3>
        <TaskDescriptionBody task={task} />
      </div>
    </NumberedSection>
  )
}

/** Step 2: what to do about it, as the agent's steps or the written guide. */
function HowToFix({ task }: { task: TaskDetail }): JSX.Element | null {
  const hasSteps = task.steps.length > 0 || Boolean(task.actionGuide)
  if (!hasSteps) return null
  return (
    <NumberedSection
      step={2}
      id="fix"
      title={task.canAutoFix ? 'Or fix it yourself' : 'How to fix it'}
    >
      {task.steps.length > 0 ? (
        <TaskStepsBody taskId={task.id} steps={task.steps} />
      ) : (
        <TaskFixGuideBody guide={task.actionGuide} />
      )}
    </NumberedSection>
  )
}

/**
 * The body: the two steps on the left, state and the agent on the right.
 *
 * Read top to bottom: what we found, then how to fix it. The right rail holds
 * what changes as you work (status, who, when) and the fix Signalor can do for you.
 */
function TaskBody({ task, fix }: { task: TaskDetail; fix: TaskAutoFix }): JSX.Element {
  return (
    <div className="cat-stagger grid grid-cols-1 items-start gap-x-6 gap-y-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-4">
        <WhatWeFound task={task} />
        <HowToFix task={task} />
      </div>
      <TaskSidebar task={task} fix={fix} />
    </div>
  )
}

/** Full-page view of one action, routed at /dashboard/[slug]/tasks/[taskId]. */
export function TaskDetailView(): JSX.Element {
  const params = useParams()
  const taskId = Number(typeof params?.taskId === 'string' ? params.taskId : NaN)
  const { task, isLoading, isError, notFound } = useTaskDetail(taskId)
  const fix = useTaskAutoFix(task)

  return (
    <>
      {/* z-20: the cat-rise transform creates a stacking context, so without an
          explicit z-index the header's dropdowns paint under the body cards. */}
      <div className="cat-rise relative z-20 shrink-0">
        {task ? <TaskDetailHeader task={task} /> : <BackToActions />}
      </div>
      <div className="-mx-3 mt-4 min-h-0 flex-1 overflow-y-auto px-3">
        <DataState
          isLoading={isLoading}
          isError={isError}
          isEmpty={notFound || !task}
          emptyTitle="Action not found"
          emptyHint="This action does not exist for your account. It may have been removed when the plan was refreshed."
        >
          {task && <TaskBody task={task} fix={fix} />}
        </DataState>
      </div>
    </>
  )
}

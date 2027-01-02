'use client'

import { useParams } from 'next/navigation'

import { DataState } from '@/features/catalyst/components/DataState'
import {
  findingDetail,
  guideText,
} from '@/features/catalyst/components/tasks/detail/action-page-model'
import { NumberedSection } from '@/features/catalyst/components/tasks/detail/NumberedSection'
import { pageTextsOf } from '@/features/catalyst/components/tasks/detail/page-texts-model'
import { TaskAffectedPages } from '@/features/catalyst/components/tasks/detail/TaskAffectedPages'
import { TaskDetailHeader } from '@/features/catalyst/components/tasks/detail/TaskDetailHeader'
import { TaskFixGuideBody } from '@/features/catalyst/components/tasks/detail/TaskFixGuide'
import { TaskPagesTable } from '@/features/catalyst/components/tasks/detail/TaskPagesTable'
import { TaskSidebar } from '@/features/catalyst/components/tasks/detail/TaskSidebar'
import { TaskStepsBody } from '@/features/catalyst/components/tasks/detail/TaskStepsCard'
import { TaskTopBar } from '@/features/catalyst/components/tasks/detail/TaskTopBar'
import { useTaskAutoFix, type TaskAutoFix } from '@/hooks/useTaskAutoFix'
import { useTaskDetail, type TaskDetail } from '@/hooks/useTaskDetail'

/** From this many pages on, they get their own searchable table instead of a short list. */
const PAGES_FOR_TABLE = 2

/** "13 pages affected", or nothing when the finding names no page. */
function pagesMeta(count: number): string | undefined {
  if (count === 0) return undefined
  return `${count} ${count === 1 ? 'page' : 'pages'} affected`
}

/** What the check found. One page is named here; more go in the table. */
function WhatWeFound({ task, hasTable }: { task: TaskDetail; hasTable: boolean }): JSX.Element {
  const detail = findingDetail(task)
  const count = task.affectedPages.length
  return (
    <NumberedSection step={1} id="found" title="What we found" meta={pagesMeta(count)}>
      <div className="flex flex-col gap-3 text-[13px] leading-relaxed text-[var(--cat-ink-2)]">
        {hasTable ? (
          <p>
            {count === 1
              ? 'This is on one page, shown below.'
              : `The same problem is on ${count} pages. They are all listed below.`}
          </p>
        ) : (
          <TaskAffectedPages pages={task.affectedPages} />
        )}
        {detail && <p className="whitespace-pre-line">{detail}</p>}
      </div>
      {task.why && (
        <div className="mt-4 border-t border-[var(--cat-border)] pt-3">
          <h3 className="mb-1 text-[13px] font-semibold text-[var(--cat-ink)]">Why it matters</h3>
          <p className="text-[13px] leading-relaxed text-[var(--cat-ink-2)]">{task.why}</p>
        </div>
      )}
    </NumberedSection>
  )
}

/** What to do about it: the agent's steps, or the written guide. */
function HowToFix({ task, step }: { task: TaskDetail; step: number }): JSX.Element | null {
  const hasSteps = task.steps.length > 0
  if (!hasSteps && !task.actionGuide) return null
  return (
    <NumberedSection step={step} id="fix" title="How to fix it yourself" collapsible>
      {hasSteps ? (
        <TaskStepsBody taskId={task.id} steps={task.steps} />
      ) : (
        <TaskFixGuideBody guide={guideText(task.actionGuide)} />
      )}
    </NumberedSection>
  )
}

/** Found, which pages, how to fix it on the left; where it stands on the right. */
function TaskBody({ task, fix }: { task: TaskDetail; fix: TaskAutoFix }): JSX.Element {
  const pages = task.affectedPages
  const texts = pageTextsOf(task.evidence)
  const hasTable = pages.length >= PAGES_FOR_TABLE || (pages.length > 0 && texts !== null)
  return (
    <div className="cat-stagger grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-4">
        <WhatWeFound task={task} hasTable={hasTable} />
        {hasTable && (
          <NumberedSection step={2} id="pages" title={`Pages to fix (${pages.length})`}>
            <TaskPagesTable
              pages={pages}
              problem={task.title}
              recId={task.recommendationId}
              texts={texts}
            />
          </NumberedSection>
        )}
        <HowToFix task={task} step={hasTable ? 3 : 2} />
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
      <div className="cat-rise shrink-0">
        <TaskTopBar taskId={task ? task.id : null} />
      </div>
      <div className="-mx-3 mt-3 min-h-0 flex-1 overflow-y-auto px-3 pb-6">
        <DataState
          isLoading={isLoading}
          isError={isError}
          isEmpty={notFound || !task}
          emptyTitle="Action not found"
          emptyHint="This action does not exist for your account. It may have been removed when the plan was refreshed."
        >
          {task && (
            // Keyed: the next action starts with its own ticks and search, not this one's.
            <div key={task.id} className="flex flex-col gap-4">
              {/* Above the cards below, so the header's menus open over them. */}
              <div className="relative z-20">
                <TaskDetailHeader task={task} fix={fix} />
              </div>
              <TaskBody task={task} fix={fix} />
            </div>
          )}
        </DataState>
      </div>
    </>
  )
}

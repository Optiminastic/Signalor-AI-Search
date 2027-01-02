'use client'

import { useParams } from 'next/navigation'
import type { ReactNode } from 'react'

import { useAccess } from '@/features/catalyst/components/access/useAccess'
import { DataState } from '@/features/catalyst/components/DataState'
import {
  findingDetail,
  guideText,
} from '@/features/catalyst/components/tasks/detail/action-page-model'
import { BotResults } from '@/features/catalyst/components/tasks/detail/BotResults'
import { NumberedSection } from '@/features/catalyst/components/tasks/detail/NumberedSection'
import {
  leadField,
  pageStatuses,
} from '@/features/catalyst/components/tasks/detail/page-texts-model'
import { PageTextsTable } from '@/features/catalyst/components/tasks/detail/PageTextsTable'
import { isAboutBots, readyCode } from '@/features/catalyst/components/tasks/detail/ready-code'
import { ReadyCode } from '@/features/catalyst/components/tasks/detail/ReadyCode'
import { TaskAffectedPages } from '@/features/catalyst/components/tasks/detail/TaskAffectedPages'
import { TaskDetailHeader } from '@/features/catalyst/components/tasks/detail/TaskDetailHeader'
import { TaskFixGuideBody } from '@/features/catalyst/components/tasks/detail/TaskFixGuide'
import { TaskPagesTable } from '@/features/catalyst/components/tasks/detail/TaskPagesTable'
import { TaskSidebar } from '@/features/catalyst/components/tasks/detail/TaskSidebar'
import { TaskStepsBody } from '@/features/catalyst/components/tasks/detail/TaskStepsCard'
import { TaskTopBar } from '@/features/catalyst/components/tasks/detail/TaskTopBar'
import { useActiveProject } from '@/hooks/useActiveProject'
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

interface Section {
  id: string
  title: string
  body: ReactNode
  collapsible?: boolean
}

/** What to do about it: the agent's steps, or the written guide. */
function fixSection(task: TaskDetail): Section | null {
  const hasSteps = task.steps.length > 0
  if (!hasSteps && !task.actionGuide) return null
  const body = hasSteps ? (
    <TaskStepsBody taskId={task.id} steps={task.steps} />
  ) : (
    <TaskFixGuideBody guide={guideText(task.actionGuide)} />
  )
  return { id: 'fix', title: 'How to fix it yourself', body, collapsible: true }
}

/** The pages with a ready text for each, or just their addresses when it isn't about a text. */
function pagesSection(task: TaskDetail): Section {
  const { affectedPages: pages, evidence } = task
  const lead = leadField(task.findingCode)
  const body = lead ? (
    <PageTextsTable pages={pages} recId={task.recommendationId} lead={lead} evidence={evidence} />
  ) : (
    <TaskPagesTable pages={pages} problem={task.title} statuses={pageStatuses(evidence)} />
  )
  return { id: 'pages', title: `Pages to fix (${pages.length})`, body }
}

/** Code is part of the fix, so it follows the steps: hidden when the plan hides those. */
function useCodeSection(task: TaskDetail): Section | null {
  const { activeOrg } = useActiveProject()
  const canSee = useAccess('actions') === 'visible'
  const brand = { name: activeOrg?.name ?? '', url: activeOrg?.url ?? '' }
  const options = canSee ? readyCode(task.findingCode, brand) : []
  if (options.length === 0) return null
  const body = <ReadyCode findingCode={task.findingCode} options={options} />
  return { id: 'code', title: 'Code to use', body }
}

/** Found, which pages, how to fix it on the left; where it stands on the right. */
function TaskBody({ task, fix }: { task: TaskDetail; fix: TaskAutoFix }): JSX.Element {
  const count = task.affectedPages.length
  const hasDetail =
    leadField(task.findingCode) !== null || Object.keys(pageStatuses(task.evidence)).length > 0
  const hasTable = count >= PAGES_FOR_TABLE || (count > 0 && hasDetail)
  const code = useCodeSection(task)
  const bots = isAboutBots(task.findingCode)
    ? { id: 'bots', title: 'What each AI bot gets', body: <BotResults /> }
    : null
  const sections: (Section | null)[] = [
    hasTable ? pagesSection(task) : null,
    bots,
    fixSection(task),
    code,
  ]
  return (
    <div className="cat-stagger grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-4">
        <WhatWeFound task={task} hasTable={hasTable} />
        {sections
          .filter(section => section !== null)
          .map(({ id, title, body, collapsible }, i) => (
            <NumberedSection key={id} step={i + 2} id={id} title={title} collapsible={collapsible}>
              {body}
            </NumberedSection>
          ))}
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

'use client'

import { useState } from 'react'

import { taskSite } from '@/features/catalyst/calendar/calendar-view-model'
import { agentHeadline, currentStage } from '@/features/catalyst/calendar/task-detail-model'
import { AgentInActionCard } from '@/features/catalyst/components/calendar/task-detail/AgentInActionCard'
import { TaskDetailHeader } from '@/features/catalyst/components/calendar/task-detail/TaskDetailHeader'
import {
  TaskDetailsTab,
  type TaskDetailsTabProps,
} from '@/features/catalyst/components/calendar/task-detail/TaskDetailsTab'
import {
  TaskDetailTabs,
  type DetailTab,
} from '@/features/catalyst/components/calendar/task-detail/TaskDetailTabs'
import { TaskHistoryTab } from '@/features/catalyst/components/calendar/task-detail/TaskHistoryTab'
import { UpdatesTimeline } from '@/features/catalyst/components/calendar/task-detail/UpdatesTimeline'
import { Activity, Loader2 } from '@/lib/icons'

/** Latest updates shown beside the details; the Activity tab has the whole log. */
const RECENT_UPDATES = 4

export interface TaskDetailBodyProps extends TaskDetailsTabProps {
  isLoading: boolean
  /** The live flow couldn't load (e.g. a backend without the flow endpoint). */
  error: string | null
}

function FlowNotice({
  isLoading,
  error,
}: Pick<TaskDetailBodyProps, 'isLoading' | 'error'>): JSX.Element | null {
  if (isLoading) {
    return (
      <p role="status" className="flex items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
        <Loader2 size={13} aria-hidden className="animate-spin" />
        Loading the latest from the agent…
      </p>
    )
  }
  if (!error) return null
  return (
    <p className="rounded-xl bg-[var(--cat-canvas)] px-3 py-2 text-[12.5px] text-[var(--cat-ink-3)]">
      Live details from the agent aren&apos;t available right now, so this shows the task&apos;s
      planned status.
    </p>
  )
}

function Updates({ props, all }: { props: TaskDetailBodyProps; all: boolean }): JSX.Element {
  const entries = props.flow?.log ?? []
  return (
    <UpdatesTimeline
      entries={all ? entries : entries.slice(0, RECENT_UPDATES)}
      empty={props.isLoading ? 'Loading…' : 'No updates yet. They appear here as the agent works.'}
    />
  )
}

/** The dialog's two columns: the task (with tabs) on the left, the agent's live state on the right. */
export function TaskDetailBody(props: TaskDetailBodyProps): JSX.Element {
  const [tab, setTab] = useState<DetailTab>('details')
  const headline = agentHeadline(props.task, props.flow, taskSite(props.task))
  return (
    <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_360px] lg:overflow-hidden">
      <div className="flex min-w-0 flex-col gap-5 p-6 lg:overflow-y-auto">
        <TaskDetailHeader task={props.task} />
        <TaskDetailTabs value={tab} onChange={setTab} />
        <FlowNotice isLoading={props.isLoading} error={props.error} />
        {tab === 'details' && <TaskDetailsTab {...props} />}
        {tab === 'activity' && <Updates props={props} all />}
        {tab === 'history' && <TaskHistoryTab flow={props.flow} />}
      </div>
      <aside className="flex flex-col gap-4 border-[var(--cat-border)] p-6 lg:overflow-y-auto lg:border-l">
        <AgentInActionCard headline={headline} stage={currentStage(props.task, props.flow)} />
        <section
          aria-label="Real-time updates"
          className="rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-canvas)] p-4"
        >
          <h3 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-[var(--cat-ink)]">
            <Activity size={17} aria-hidden className="text-[#e04a3d]" />
            Real-time updates
          </h3>
          <Updates props={props} all={false} />
        </section>
      </aside>
    </div>
  )
}

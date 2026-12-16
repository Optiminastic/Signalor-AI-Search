import type { ReactNode } from 'react'

import { isOwnerTask } from '@/features/catalyst/calendar/calendar-model'
import { stagesFromStatus } from '@/features/catalyst/calendar/task-detail-model'
import { FlowNextStep, type FlowLinks } from '@/features/catalyst/components/calendar/FlowNextStep'
import { TaskFlowSteps } from '@/features/catalyst/components/calendar/task-detail/TaskFlowSteps'
import type { PlanTaskChoice } from '@/lib/api/agent-mode-approvals'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'
import type { TaskFlow } from '@/lib/api/agent-mode-task-flow'
import { CalendarDays, ExternalLink, Link2, Network, Sparkles, Timer, User } from '@/lib/icons'

const CARD = 'rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-canvas)] p-4'
const FALLBACK_ABOUT =
  'The Growth Agent planned this to raise how often AI answers mention your brand.'

export interface TaskDetailsTabProps {
  task: CalendarTask
  flow: TaskFlow | null
  links: FlowLinks
  busy: boolean
  onSetStatus: (taskId: number, status: PlanTaskChoice) => void
}

function SectionTitle({ icon, children }: { icon: ReactNode; children: ReactNode }): JSX.Element {
  return (
    <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[var(--cat-ink)]">
      {icon}
      {children}
    </h3>
  )
}

function About({ task }: { task: CalendarTask }): JSX.Element {
  return (
    <section aria-label="About this task" className={`${CARD} flex flex-col gap-2.5`}>
      <SectionTitle icon={<Sparkles size={17} aria-hidden className="text-[#e04a3d]" />}>
        About this task
      </SectionTitle>
      <p className="text-[13.5px] leading-relaxed text-[var(--cat-ink-2)]">
        {task.rationale || FALLBACK_ABOUT}
      </p>
      {task.targetUrl && (
        <a
          href={task.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex max-w-full items-center gap-2 self-start text-[13px] text-[var(--cat-ink)] underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
        >
          <Link2 size={14} aria-hidden className="shrink-0 text-[var(--cat-ink-3)]" />
          <span className="truncate">{task.targetUrl}</span>
          <ExternalLink size={13} aria-hidden className="shrink-0 text-[var(--cat-ink-3)]" />
        </a>
      )}
    </section>
  )
}

function Facts({ task }: { task: CalendarTask }): JSX.Element {
  const when = new Date(`${task.scheduledFor}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
  const owner = isOwnerTask(task.channel)
  return (
    <dl className={`${CARD} grid grid-cols-2 divide-x divide-[var(--cat-border)] py-3`}>
      <div className="flex flex-col gap-1.5 pr-4">
        <dt className="flex items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
          <Timer size={14} aria-hidden />
          Scheduled on
        </dt>
        <dd className="flex items-center gap-2 text-[13.5px] font-medium text-[var(--cat-ink)]">
          <CalendarDays size={14} aria-hidden className="text-[var(--cat-ink-3)]" />
          {when}
        </dd>
      </div>
      <div className="flex flex-col gap-1.5 pl-4">
        <dt className="flex items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
          <User size={14} aria-hidden />
          Assigned to
        </dt>
        <dd className="flex items-center gap-2 text-[13.5px] font-medium text-[var(--cat-ink)]">
          {owner ? (
            <User size={14} aria-hidden className="text-[var(--cat-ink-3)]" />
          ) : (
            <Sparkles size={14} aria-hidden className="text-[#e04a3d]" />
          )}
          {owner ? 'You' : 'Agent'}
        </dd>
      </div>
    </dl>
  )
}

/** Details: what the task is, the owner's next step, its flow, and when and by whom. */
export function TaskDetailsTab({
  task,
  flow,
  links,
  busy,
  onSetStatus,
}: TaskDetailsTabProps): JSX.Element {
  const steps = flow ?? stagesFromStatus(task)
  return (
    <div className="flex flex-col gap-4">
      <About task={task} />
      {flow && flow.next_step.key !== 'none' && (
        <FlowNextStep flow={flow} links={links} busy={busy} onSetStatus={onSetStatus} />
      )}
      <section aria-label="Task flow" className="flex flex-col gap-3 px-1">
        <SectionTitle icon={<Network size={17} aria-hidden className="text-[var(--cat-ink-2)]" />}>
          Task flow
        </SectionTitle>
        <TaskFlowSteps
          stages={steps.stages}
          note={steps.note}
          working={flow?.working ?? task.working}
        />
      </section>
      <Facts task={task} />
    </div>
  )
}

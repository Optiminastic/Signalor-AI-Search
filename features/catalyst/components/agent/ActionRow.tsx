'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { ActionRowCta, ctaWidth } from '@/features/catalyst/components/agent/ActionRowCta'
import { PriorityPill } from '@/features/catalyst/components/agent/PriorityPill'
import { SowChip } from '@/features/catalyst/components/agent/SowChip'
import { TaskTypeIcon } from '@/features/catalyst/components/agent/TaskTypeIcon'
import { plainTaskName } from '@/features/catalyst/task-plain-names'
import { formatEffort, TASK_TYPE_LABEL, taskTypeOf } from '@/features/catalyst/tasks-data'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { AgentAction } from '@/lib/api/agent'

/** The title, stretched over the row as its link, and the description. */
function ActionTitle({ action }: { action: AgentAction }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div className="min-w-0 flex-1 basis-[calc(100%-44px)] md:basis-0">
      <p className="truncate text-[13px] font-medium text-[var(--cat-ink)]">
        {action.is_top_fix && <span className="text-primary-ink mr-1.5">★</span>}
        <TransitionLink
          href={brandPath(`tasks/${action.action_id}`)}
          className="decoration-[var(--cat-ink-3)] underline-offset-2 group-hover:underline after:absolute after:inset-0"
        >
          {plainTaskName(action.finding_code, action.title)}
        </TransitionLink>
      </p>
      {action.description && (
        <p className="mt-0.5 truncate text-[11px] text-[var(--cat-ink-3)]">{action.description}</p>
      )}
    </div>
  )
}

/** One plan task. The whole row links to the task's detail page (stretched
 * title link); the CTA sits above the overlay and keeps its own click. On phones the
 * priority and buttons go on a second line, so the title keeps its room. */
export function ActionRow({ action, group }: { action: AgentAction; group: string }): JSX.Element {
  const type = taskTypeOf(action)
  return (
    <div className="group relative flex flex-wrap items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--cat-hover)] md:flex-nowrap">
      <span
        title={TASK_TYPE_LABEL[type]}
        className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[var(--cat-hover)] text-[var(--cat-ink-2)] group-hover:bg-[var(--cat-card)]"
      >
        <TaskTypeIcon type={type} size={16} />
      </span>
      <ActionTitle action={action} />
      <div className="flex shrink-0 items-center gap-1.5 md:w-[108px] md:justify-end">
        {action.in_sow && <SowChip />}
        <PriorityPill priority={action.priority} />
      </div>
      <span className="hidden w-[56px] shrink-0 text-right text-[11px] text-[var(--cat-ink-3)] lg:block">
        {formatEffort(action.effort)}
      </span>
      <div
        className={`relative ml-auto flex flex-wrap items-center justify-end gap-2 md:ml-0 md:shrink-0 md:flex-nowrap ${ctaWidth(group)}`}
      >
        <ActionRowCta action={action} group={group} />
      </div>
    </div>
  )
}

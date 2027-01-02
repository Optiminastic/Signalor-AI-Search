'use client'

import { Chip } from '@/components/base/badges/chip'
import { TransitionLink } from '@/components/TransitionLink'
import { ActionRowCta } from '@/features/catalyst/components/agent/ActionRowCta'
import { PriorityPill } from '@/features/catalyst/components/agent/PriorityPill'
import { SowChip } from '@/features/catalyst/components/agent/SowChip'
import { plainTaskName } from '@/features/catalyst/task-plain-names'
import { formatEffort, TASK_TYPE_LABEL, taskTypeOf } from '@/features/catalyst/tasks-data'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { AgentAction } from '@/lib/api/agent'

/** A Content action in the queue style: id and tags, then the title, then the work button. */
export function ContentActionRow({ action }: { action: AgentAction }): JSX.Element {
  const brandPath = useBrandPath()
  const effort = formatEffort(action.effort)
  return (
    <div className="group relative flex items-center gap-4 px-4 py-3 transition-colors hover:bg-[var(--cat-hover)]">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[11px] text-[var(--cat-ink-3)]">
            ACT-{action.action_id}
          </span>
          <Chip variant="caption" color="neutral">
            {TASK_TYPE_LABEL[taskTypeOf(action)]}
          </Chip>
          {action.in_sow && <SowChip />}
          <PriorityPill priority={action.priority} />
          {action.is_top_fix && <span className="text-primary-ink text-[11px]">★ Top fix</span>}
          {effort && <span className="text-[11px] text-[var(--cat-ink-3)]">· {effort}</span>}
        </div>
        <p className="mt-1 text-[14px] font-medium text-[var(--cat-ink)]">
          <TransitionLink
            href={brandPath(`tasks/${action.action_id}`)}
            className="decoration-[var(--cat-ink-3)] underline-offset-2 group-hover:underline after:absolute after:inset-0"
          >
            {plainTaskName(action.finding_code, action.title)}
          </TransitionLink>
        </p>
        {action.description && (
          <p className="mt-0.5 line-clamp-1 text-[12px] text-[var(--cat-ink-3)]">
            {action.description}
          </p>
        )}
      </div>
      <div className="relative flex shrink-0 items-center gap-2">
        <ActionRowCta action={action} group="Content" />
      </div>
    </div>
  )
}

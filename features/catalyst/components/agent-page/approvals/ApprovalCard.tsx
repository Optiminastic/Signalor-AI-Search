import { ArrowRight, CalendarDays, ListChecks } from 'lucide-react'

import { draftSummary, shortDate } from '@/features/catalyst/approval-filters'
import { ActionStateBadge } from '@/features/catalyst/components/agent-page/approvals/ActionStateBadge'
import { DraftIcon } from '@/features/catalyst/components/agent-page/approvals/DraftIcon'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'

interface ApprovalCardProps {
  action: AgentAction
  onOpen: (actionId: string) => void
}

const META_ICON = {
  size: 13,
  strokeWidth: 1.9,
  'aria-hidden': true,
  className: 'shrink-0',
} as const

/** What the draft is and where it goes, beside its icon. */
function Heading({ action }: { action: AgentAction }): JSX.Element {
  const { type, destination } = draftSummary(action)
  const platform = action.content?.type === 'social' ? action.content.platform : undefined
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <DraftIcon kind={action.kind} platform={platform} size="md" />
      <span className="min-w-0">
        <span className="block truncate text-[12.5px] font-semibold text-[var(--cat-ink)]">
          {type}
        </span>
        {destination && (
          <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">
            {destination}
          </span>
        )}
      </span>
    </span>
  )
}

/** When it was drafted and, when the title doesn't already say so, which task it belongs to. */
function Meta({ action }: { action: AgentAction }): JSX.Element {
  const created = shortDate(action.createdAt)
  // A post is titled after its task, so naming the task again would repeat the title.
  const fromTask = draftSummary(action).title !== action.task.title
  return (
    <span className="flex min-w-0 items-center gap-3 text-[12px] text-[var(--cat-ink-3)]">
      {created && (
        <span className="flex shrink-0 items-center gap-1">
          <CalendarDays {...META_ICON} />
          Drafted {created}
        </span>
      )}
      {fromTask && (
        <span className="flex min-w-0 items-center gap-1">
          <ListChecks {...META_ICON} />
          <span className="truncate">{action.task.title}</span>
        </span>
      )}
    </span>
  )
}

/**
 * One draft waiting for a decision: what it is, who it goes to, how it starts.
 * The card opens the full draft; approving and rejecting happen there, on the
 * exact text the owner has in front of them.
 */
export function ApprovalCard({ action, onOpen }: ApprovalCardProps): JSX.Element {
  const summary = draftSummary(action)
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(action.id)}
        className="group flex w-full flex-col gap-2.5 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] p-3.5 text-left transition-[border-color,box-shadow] hover:border-[var(--cat-ink-3)] hover:shadow-[0_2px_8px_rgba(16,24,40,.05)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
      >
        <span className="flex items-center justify-between gap-3">
          <Heading action={action} />
          <ActionStateBadge state={action.state} kind={action.kind} />
        </span>
        <span className="text-[14px] leading-snug font-semibold text-[var(--cat-ink)]">
          {summary.title}
        </span>
        {summary.preview && (
          <span className="line-clamp-2 text-[12.5px] leading-relaxed text-[var(--cat-ink-2)]">
            {summary.preview}
          </span>
        )}
        <span className="flex items-center justify-between gap-3 border-t border-[var(--cat-border)] pt-2.5">
          <Meta action={action} />
          <span className="text-primary-ink flex shrink-0 items-center gap-1 text-[12.5px] font-semibold">
            Review draft
            <ArrowRight
              size={13}
              strokeWidth={2.2}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </span>
      </button>
    </li>
  )
}

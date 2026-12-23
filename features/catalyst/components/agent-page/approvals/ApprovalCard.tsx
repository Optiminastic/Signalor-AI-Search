import { ArrowRight, CornerDownRight, FileText, Mail, MessageSquareText } from 'lucide-react'

import { draftSummary, filterOf, shortDate } from '@/features/catalyst/approval-filters'
import { ActionStateBadge } from '@/features/catalyst/components/agent-page/approvals/ActionStateBadge'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'

interface ApprovalCardProps {
  action: AgentAction
  onOpen: (actionId: string) => void
}

const TYPE_ICONS = { email: Mail, article: FileText, social: MessageSquareText } as const

function TypeLabel({ action }: { action: AgentAction }): JSX.Element {
  const Icon =
    action.kind === 'send_follow_up' ? CornerDownRight : TYPE_ICONS[filterOf(action.kind)]
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[var(--cat-ink-2)]">
      <Icon size={14} strokeWidth={1.9} aria-hidden="true" className="shrink-0" />
      <span className="truncate">{draftSummary(action).type}</span>
    </span>
  )
}

function Meta({ action }: { action: AgentAction }): JSX.Element {
  const { destination } = draftSummary(action)
  const created = shortDate(action.createdAt)
  const parts = [destination, created && `Drafted ${created}`, `For: ${action.task.title}`]
  return (
    <p className="truncate text-[12px] text-[var(--cat-ink-3)]">
      {parts.filter(Boolean).join(' · ')}
    </p>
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
        className="group flex w-full flex-col gap-2 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] p-3.5 text-left transition-[border-color,box-shadow] hover:border-[var(--cat-ink-3)] hover:shadow-[0_2px_8px_rgba(16,24,40,.05)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
      >
        <span className="flex items-center justify-between gap-3">
          <TypeLabel action={action} />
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
        <span className="mt-0.5 flex items-center justify-between gap-3 border-t border-[var(--cat-border)] pt-2.5">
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

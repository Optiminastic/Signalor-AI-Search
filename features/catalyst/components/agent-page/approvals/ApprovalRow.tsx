import {
  ChevronRight,
  CornerDownRight,
  FileText,
  Mail,
  MessageSquareText,
  type LucideIcon,
} from 'lucide-react'

import { kindLabel } from '@/features/catalyst/agent-approvals'
import { rowAction } from '@/features/catalyst/approval-groups'
import { ActionStateBadge } from '@/features/catalyst/components/agent-page/approvals/ActionStateBadge'
import type { ActionState } from '@/lib/api/agent-mode-approvals'

interface ApprovalRowProps {
  row: {
    id: string
    kind: string
    state: ActionState
    title: string
    /** One extra line, e.g. who an email goes to or why a send failed. */
    note: string
  }
  onOpen: (actionId: string) => void
}

type KindKey = 'email' | 'follow_up' | 'article' | 'social'

const KIND_ICONS: Record<KindKey, LucideIcon> = {
  email: Mail,
  follow_up: CornerDownRight,
  article: FileText,
  social: MessageSquareText,
}

/** What kind of action: email, follow-up, article or social post. */
function kindKey(kind: string): KindKey {
  if (kind.includes('article')) return 'article'
  if (kind.includes('social')) return 'social'
  return kind === 'send_follow_up' ? 'follow_up' : 'email'
}

function KindTile({ kind }: { kind: string }): JSX.Element {
  const Icon = KIND_ICONS[kindKey(kind)]
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] text-[var(--cat-ink-2)]">
      <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
    </span>
  )
}

/** One action in the list: what it is, where it stands, opens its details. */
export function ApprovalRow({ row, onOpen }: ApprovalRowProps): JSX.Element {
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(row.id)}
        className="flex w-full items-center gap-3 rounded-md px-2 py-2.5 text-left transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
      >
        <KindTile kind={row.kind} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-[var(--cat-ink)]">
            {row.title}
          </span>
          <span className="mt-0.5 block truncate text-[11.5px] text-[var(--cat-ink-3)]">
            {kindLabel(row.kind)}
            {row.note ? ` · ${row.note}` : ''}
          </span>
        </span>
        <ActionStateBadge state={row.state} kind={row.kind} />
        <span className="flex shrink-0 items-center gap-0.5 text-[12px] font-medium text-[var(--cat-ink-2)]">
          {rowAction(row.state)}
          <ChevronRight size={14} className="text-[var(--cat-ink-3)]" aria-hidden="true" />
        </span>
      </button>
    </li>
  )
}

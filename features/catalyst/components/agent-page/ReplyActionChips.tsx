'use client'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import {
  CONNECT_LABELS,
  TAB_LABELS,
  type ConnectTool,
  type ReplyActions,
} from '@/features/catalyst/components/agent-page/reply-actions'
import { useGmailConnection } from '@/hooks/useGmailConnection'
import { ArrowUpRight, Plug } from '@/lib/icons'

interface ReplyActionChipsProps {
  actions: ReplyActions
  onAsk: (question: string) => void
}

const ACTION =
  'inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2.5 text-[12px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'
// The same quiet button as "Open ...", marked by its accent icon: a next step, not an alarm.
const CONNECT_CHIP = `${ACTION} [&>svg]:text-[#e04a3d]`
const FOLLOW_UP =
  'inline-flex h-7 items-center rounded-full border border-[var(--cat-border)] px-2.5 text-left text-[12px] text-[var(--cat-ink-2)] transition-colors hover:border-[var(--cat-ink-3)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

interface ConnectChipProps {
  tool: ConnectTool
}

/** Opens the + panel; for Gmail, hidden once the mailbox is already connected. */
function ConnectChip({ tool }: ConnectChipProps): JSX.Element | null {
  const { orgSlug, setToolsOpen } = useAgentUi()
  const gmail = useGmailConnection(tool === 'gmail' ? orgSlug : '')
  if (tool === 'gmail' && gmail.status.connected) return null
  return (
    <button type="button" className={CONNECT_CHIP} onClick={() => setToolsOpen(true)}>
      <Plug size={12} strokeWidth={2.2} aria-hidden="true" />
      Connect {CONNECT_LABELS[tool]}
    </button>
  )
}

/** Next steps under the latest reply: actions first (connect a tool, open a board tab), then questions to ask. */
export function ReplyActionChips({ actions, onAsk }: ReplyActionChipsProps): JSX.Element | null {
  const { setTab } = useAgentUi()
  const { tabs, followUps, connect } = actions
  if (!connect && tabs.length === 0 && followUps.length === 0) return null
  const hasActions = Boolean(connect) || tabs.length > 0
  return (
    <div className="mt-3 flex flex-col gap-2.5" aria-label="Suggested next steps">
      {hasActions && (
        <div className="flex flex-wrap gap-1.5">
          {connect && <ConnectChip tool={connect} />}
          {tabs.map(tab => (
            <button key={tab} type="button" className={ACTION} onClick={() => setTab(tab)}>
              Open {TAB_LABELS[tab]} <ArrowUpRight size={12} strokeWidth={2.2} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
      {followUps.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="mr-0.5 text-[12px] text-[var(--cat-ink-3)]">Ask next</p>
          {followUps.map(question => (
            <button
              key={question}
              type="button"
              className={FOLLOW_UP}
              onClick={() => onAsk(question)}
            >
              {question}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

'use client'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import {
  CONNECT_LABELS,
  TAB_LABELS,
  type ConnectTool,
  type ReplyActions,
} from '@/features/catalyst/components/agent-page/reply-actions'
import { useGmailConnection } from '@/hooks/useGmailConnection'
import { ArrowUpRight, CornerDownRight, Plug } from '@/lib/icons'

interface ReplyActionChipsProps {
  actions: ReplyActions
  onAsk: (question: string) => void
}

const ACTION =
  'inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2.5 text-[12px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'
const CONNECT_CHIP =
  'inline-flex h-7 items-center gap-1.5 rounded-md bg-primary-strong px-2.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90'
const FOLLOW_UP =
  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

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
    <div className="mt-4 flex flex-col gap-3" aria-label="Suggested next steps">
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
        <div className="flex max-w-[520px] flex-col border-t border-[var(--cat-border)] pt-2">
          <p className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
            Ask next
          </p>
          {followUps.map(question => (
            <button
              key={question}
              type="button"
              className={FOLLOW_UP}
              onClick={() => onAsk(question)}
            >
              <CornerDownRight size={12} strokeWidth={2} aria-hidden="true" className="shrink-0" />
              {question}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

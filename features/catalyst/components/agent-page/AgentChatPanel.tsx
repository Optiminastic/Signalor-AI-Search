import { SignalorMark } from '@/components/SignalorMark'
import { AgentComposer } from '@/features/catalyst/components/agent-page/AgentComposer'
import { AgentThread } from '@/features/catalyst/components/agent-page/AgentThread'
import { PendingAppWrites } from '@/features/catalyst/components/agent-page/app-writes/PendingAppWrites'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'

interface AgentChatPanelProps {
  orgSlug: string
  brandName: string
  chat: {
    messages: AgentChatMessage[]
    thinking: boolean
    error: string | null
    send: (message: string) => void
  }
}

/** The reading column: the header, the conversation and the composer share one edge. */
const COLUMN = 'mx-auto w-full max-w-[52rem] px-5 md:px-8'

/**
 * The conversation: the page's one main surface. No card around it; messages
 * above, the composer pinned at the foot, all in one reading column.
 */
export function AgentChatPanel({ orgSlug, brandName, chat }: AgentChatPanelProps): JSX.Element {
  return (
    <section
      aria-label="Conversation"
      className="cat-agent-enter flex min-h-0 w-full flex-1 flex-col"
    >
      <header className={`${COLUMN} flex items-center justify-between gap-3 pt-2 pb-3`}>
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e04a3d]/10">
            <SignalorMark className="text-primary-ink h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[var(--cat-ink)]">SignalorAI Agent</p>
            <p className="truncate text-[11px] text-[var(--cat-ink-3)]">Growing {brandName}</p>
          </div>
        </div>
      </header>
      <AgentThread
        column={COLUMN}
        messages={chat.messages}
        error={chat.error}
        onAsk={chat.send}
        busy={chat.thinking}
      />
      <div className={`${COLUMN} shrink-0 pt-2 pb-3`}>
        <div className="mb-2 max-h-[40vh] overflow-y-auto">
          <PendingAppWrites orgSlug={orgSlug} />
        </div>
        <AgentComposer orgSlug={orgSlug} onSend={chat.send} disabled={chat.thinking} />
        <p className="mt-2 text-center text-[11px] text-[var(--cat-ink-3)]">
          Replies are generated and can be wrong. Nothing is sent without your approval.
        </p>
      </div>
    </section>
  )
}

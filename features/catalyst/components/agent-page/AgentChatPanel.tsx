import { SignalorMark } from '@/components/SignalorMark'
import { AgentComposer } from '@/features/catalyst/components/agent-page/AgentComposer'
import { AgentThread } from '@/features/catalyst/components/agent-page/AgentThread'
import { PendingAppWrites } from '@/features/catalyst/components/agent-page/app-writes/PendingAppWrites'
import { GREEN } from '@/features/catalyst/constants'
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

const TITLE_FALLBACK = 'New chat'

/** What the chat is about: the first thing the owner asked. */
function chatTitle(messages: AgentChatMessage[]): string {
  return messages.find(message => message.role === 'user')?.content.trim() || TITLE_FALLBACK
}

type ChatHeaderProps = Pick<AgentChatPanelProps, 'brandName' | 'chat'>

/**
 * Names the conversation by its first question, with the Agent's state beside the
 * brand it works for: a steady green dot when ready, a pulsing brand dot while replying.
 */
function ChatHeader({ brandName, chat }: ChatHeaderProps): JSX.Element {
  const working = chat.thinking
  return (
    <header className={`${COLUMN} flex items-center gap-3 pt-4 pb-3`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-[var(--cat-border)] bg-[var(--cat-card)]">
        <SignalorMark className="text-primary-ink size-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[14px] leading-tight font-semibold text-[var(--cat-ink)]">
          {chatTitle(chat.messages)}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[var(--cat-ink-3)]">
          <span
            aria-hidden
            className={`size-1.5 shrink-0 rounded-full ${working ? 'bg-primary motion-safe:animate-pulse' : ''}`}
            style={working ? undefined : { background: GREEN }}
          />
          <span className="truncate">
            {working ? 'Working' : 'Ready'} · Agent for {brandName}
          </span>
        </p>
      </div>
    </header>
  )
}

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
      <ChatHeader brandName={brandName} chat={chat} />
      <AgentThread column={COLUMN} messages={chat.messages} error={chat.error} />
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

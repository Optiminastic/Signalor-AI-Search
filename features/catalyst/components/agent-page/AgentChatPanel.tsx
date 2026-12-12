import { SignalorMark } from '@/components/SignalorMark'
import { AgentComposer } from '@/features/catalyst/components/agent-page/AgentComposer'
import { AgentThread } from '@/features/catalyst/components/agent-page/AgentThread'
import { BoardLauncher } from '@/features/catalyst/components/agent-page/BoardLauncher'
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

/** The conversation: the page's one main surface, centred, with shortcuts to the board. */
export function AgentChatPanel({ orgSlug, brandName, chat }: AgentChatPanelProps): JSX.Element {
  return (
    <section
      aria-label="Conversation"
      className="cat-agent-dock mx-auto flex min-h-0 w-full max-w-[860px] flex-col rounded-[22px] border border-white/70 bg-[var(--cat-content)]/45 shadow-[0_10px_40px_rgba(120,60,30,.08)] backdrop-blur-xl dark:border-white/10"
    >
      <header className="flex items-center gap-2.5 px-5 pt-4 pb-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e04a3d]/10">
          <SignalorMark className="text-primary-ink h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[var(--cat-ink)]">SignalorAI Agent</p>
          <p className="truncate text-[11px] text-[var(--cat-ink-3)]">Growing {brandName}</p>
        </div>
      </header>
      <BoardLauncher />
      <AgentThread
        messages={chat.messages}
        error={chat.error}
        onAsk={chat.send}
        busy={chat.thinking}
      />
      <div className="px-4 pb-4">
        <AgentComposer orgSlug={orgSlug} onSend={chat.send} disabled={chat.thinking} />
      </div>
    </section>
  )
}

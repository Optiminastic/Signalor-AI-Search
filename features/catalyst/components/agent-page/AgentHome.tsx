import { AgentComposer } from '@/features/catalyst/components/agent-page/AgentComposer'
import { AgentQuickStart } from '@/features/catalyst/components/agent-page/AgentQuickStart'
import {
  AgentRecentChats,
  type RecentChatsProps,
} from '@/features/catalyst/components/agent-page/AgentRecentChats'
import { HomeOverview } from '@/features/catalyst/components/agent-page/home/HomeOverview'
import type { ChatTurnOptions } from '@/lib/api/agent-mode-chat'

interface AgentHomeProps {
  orgSlug: string
  brandName: string
  onSend: (message: string, turn?: ChatTurnOptions) => void
  busy: boolean
  recent: RecentChatsProps
  /** The dashboard page the owner came from, e.g. "Prompt Tracker"; shown above the composer. */
  askingAbout?: string
}

/** The new-chat screen: the composer and starter questions, then what needs the owner, what is next and what just happened. */
export function AgentHome({
  orgSlug,
  brandName,
  onSend,
  busy,
  recent,
  askingAbout,
}: AgentHomeProps): JSX.Element {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="cat-rise mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 pt-12 pb-12">
        <h1 className="text-center text-[28px] leading-[1.15] font-semibold tracking-tight text-balance text-[var(--cat-ink)] sm:text-[34px]">
          Let&apos;s make AI recommend <span className="text-primary-ink">{brandName}</span>.
        </h1>
        {askingAbout && (
          <p className="-mb-3 text-[12.5px] text-[var(--cat-ink-2)]">
            The Agent will read your{' '}
            <span className="font-semibold text-[var(--cat-ink)]">{askingAbout}</span> page first.
          </p>
        )}
        <AgentComposer orgSlug={orgSlug} onSend={onSend} disabled={busy} />
        <AgentQuickStart onPick={onSend} disabled={busy} />
        <HomeOverview orgSlug={orgSlug} />
        <AgentRecentChats chats={recent.chats} href={recent.href} />
      </div>
    </div>
  )
}

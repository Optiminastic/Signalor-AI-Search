import type { AgentAccess } from '@/features/catalyst/agent-access'
import { AgentCanvas } from '@/features/catalyst/components/agent-page/AgentCanvas'
import { AgentComposer } from '@/features/catalyst/components/agent-page/AgentComposer'
import { AgentQuickStart } from '@/features/catalyst/components/agent-page/AgentQuickStart'
import {
  AgentRecentChats,
  type RecentChatsProps,
} from '@/features/catalyst/components/agent-page/AgentRecentChats'
import { AgentUiProvider } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { HomeOverview } from '@/features/catalyst/components/agent-page/home/HomeOverview'
import type { ChatTurnOptions } from '@/lib/api/agent-mode-chat'

interface AgentHomeProps {
  orgSlug: string
  brandName: string
  onSend: (message: string, turn?: ChatTurnOptions) => void
  busy: boolean
  /** How the signed-in person reaches this brand. */
  access: AgentAccess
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
  access,
  recent,
  askingAbout,
}: AgentHomeProps): JSX.Element {
  return (
    <AgentUiProvider orgSlug={orgSlug} access={access}>
      <div className="cat-rise mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-6 px-4 pt-12 pb-12">
        <span className="text-primary-ink rounded-full border border-[#e04a3d]/25 bg-[#e04a3d]/10 px-2.5 py-0.5 text-[11px] font-semibold">
          Autonomous agent · {brandName}
        </span>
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
      <AgentCanvas orgSlug={orgSlug} />
    </AgentUiProvider>
  )
}

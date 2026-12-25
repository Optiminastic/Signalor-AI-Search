'use client'

import { usePathname, useSearchParams } from 'next/navigation'

import type { AgentAccess } from '@/features/catalyst/agent-access'
import { originFromParams, originLabel, type AgentOrigin } from '@/features/catalyst/agent-origin'
import { AgentCanvas } from '@/features/catalyst/components/agent-page/AgentCanvas'
import { AgentChatPanel } from '@/features/catalyst/components/agent-page/AgentChatPanel'
import { AgentHome } from '@/features/catalyst/components/agent-page/AgentHome'
import { AgentTopBar } from '@/features/catalyst/components/agent-page/AgentTopBar'
import { AgentUiProvider } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { ArticleChatBar } from '@/features/catalyst/components/agent-page/ArticleChatBar'
import { boardTabFrom, type BoardTab } from '@/features/catalyst/components/agent-page/BoardTabs'
import { useAgentChats } from '@/hooks/useAgentChats'
import { useAgentModeChat } from '@/hooks/useAgentModeChat'
import { useAgentModeProgram } from '@/hooks/useAgentModeProgram'
import type { AgentProgram } from '@/lib/api/agent-mode'
import type { AgentChatSummary } from '@/lib/api/agent-mode-chat'

interface AgentWorkspaceProps {
  orgSlug: string
  brandName: string
  onReplayIntro: () => void
}

interface AgentMainProps {
  orgSlug: string
  brandName: string
  chatId: string | undefined
  agentHref: string
  chats: AgentChatSummary[]
}

function ProgramNotice({ message }: { message: string }): JSX.Element {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-6 text-center">
      <p className="text-[15px] font-semibold text-[var(--cat-ink)]">
        The agent isn&apos;t available yet
      </p>
      <p className="mt-2 text-[13px] text-[var(--cat-ink-2)]">{message}</p>
    </div>
  )
}

/** URL of the brand's Agent mode, e.g. /dashboard/<slug>/agent-mode. */
function agentModeHref(orgSlug: string): string {
  return `/dashboard/${orgSlug}/agent-mode`
}

/**
 * The open chat id from the URL (/agent-mode/<chatId>). Read from the pathname,
 * not useParams: usePathname follows window.history.pushState, useParams does not.
 */
function chatIdFromPath(pathname: string, agentHref: string): string | undefined {
  const prefix = `${agentHref}/`
  if (!pathname.startsWith(prefix)) return undefined
  return pathname.slice(prefix.length).split('/')[0] || undefined
}

interface OpenChatProps {
  orgSlug: string
  brandName: string
  access: AgentAccess
  chat: LiveChat
  linkedTab: BoardTab | undefined
  /** Set when the screen was opened from a `?tab=` link with no chat: closing returns home. */
  onPanelClosed: (() => void) | undefined
}

/** The conversation filling the page, with the board as a panel over it. */
function OpenChat(props: OpenChatProps): JSX.Element {
  const { orgSlug, brandName, access, chat, linkedTab, onPanelClosed } = props
  return (
    <AgentUiProvider
      orgSlug={orgSlug}
      access={access}
      initialTab={linkedTab}
      onPanelClosed={onPanelClosed}
      ask={access === 'viewer' ? undefined : chat.send}
    >
      <div className="flex min-h-0 flex-1 gap-3 px-4 pb-4">
        <AgentChatPanel orgSlug={orgSlug} brandName={brandName} chat={chat} />
        <AgentCanvas orgSlug={orgSlug} />
      </div>
    </AgentUiProvider>
  )
}

type LiveChat = ReturnType<typeof useAgentModeChat>

/** Until the program says otherwise, the caller is treated as the owner. */
function accessOf(program: AgentProgram | null): AgentAccess {
  return program?.access ?? 'owner'
}

/** Staff viewing a customer can read the chat but never send into it. */
function chatFor(access: AgentAccess, live: LiveChat): LiveChat {
  return access === 'viewer' ? { ...live, thinking: true } : live
}

/** The home screen shows for a new chat with nothing else asked for. */
function showsHome(blank: boolean, linkedTab: BoardTab | undefined, thinking: boolean): boolean {
  return blank && !linkedTab && !thinking
}

/** Opened from a `?tab=` link with no chat: closing the panel returns to the home screen. */
function closesToHome(blank: boolean, linkedTab: BoardTab | undefined): boolean {
  return blank && Boolean(linkedTab)
}

function labelOf(origin: AgentOrigin | null): string | undefined {
  return origin ? originLabel(origin) : undefined
}

/**
 * Centred home for a new chat. Once a chat starts (or a saved one is opened), the
 * conversation fills the page; the board opens over it as a panel when asked for.
 * A new chat moves to its own URL without remounting, so the entrance plays once.
 */
function AgentMain({ orgSlug, brandName, chatId, agentHref, chats }: AgentMainProps): JSX.Element {
  const program = useAgentModeProgram(orgSlug)
  // A link such as ?tab=approvals opens the board directly, with no chat needed first.
  const searchParams = useSearchParams()
  const linkedTab = boardTabFrom(searchParams.get('tab'))
  // Set by the top-bar Agent button: the dashboard page the owner came from.
  const origin = originFromParams(searchParams)
  const live = useAgentModeChat({
    orgSlug,
    chatId,
    onStarted: id => window.history.pushState(null, '', `${agentHref}/${id}`),
    origin,
  })
  if (program.error) return <ProgramNotice message={program.error} />
  const access = accessOf(program.program)
  const chat = chatFor(access, live)
  const blank = !chatId && live.messages.length === 0
  if (showsHome(blank, linkedTab, live.thinking)) {
    return (
      <AgentHome
        orgSlug={orgSlug}
        brandName={brandName}
        onSend={chat.send}
        access={access}
        busy={chat.thinking}
        askingAbout={labelOf(origin)}
        recent={{ chats, href: id => `${agentHref}/${id}` }}
      />
    )
  }
  const backHome = (): void => window.history.replaceState(null, '', agentHref)
  return (
    <OpenChat
      {...{ orgSlug, brandName, access, chat, linkedTab }}
      onPanelClosed={closesToHome(blank, linkedTab) ? backHome : undefined}
    />
  )
}

/** The full-page agent: a slim top bar (history, new chat) over the chat. */
export function AgentWorkspace({
  orgSlug,
  brandName,
  onReplayIntro,
}: AgentWorkspaceProps): JSX.Element {
  const agentHref = agentModeHref(orgSlug)
  const chatId = chatIdFromPath(usePathname(), agentHref)
  const chats = useAgentChats(orgSlug)
  return (
    <main className="relative flex h-dvh flex-col bg-[var(--cat-canvas)]">
      <AgentTopBar
        orgSlug={orgSlug}
        dashboardHref={`/dashboard/${orgSlug}`}
        agentHref={agentHref}
        chats={chats}
        activeChatId={chatId}
        onReplayIntro={onReplayIntro}
      />
      <div className="relative flex min-h-0 flex-1 flex-col">
        <ArticleChatBar orgSlug={orgSlug} chat={chats.find(c => c.id === chatId)} />
        <AgentMain {...{ orgSlug, brandName, chatId, agentHref, chats }} />
      </div>
    </main>
  )
}

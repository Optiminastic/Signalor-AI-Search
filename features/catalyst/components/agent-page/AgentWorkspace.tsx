'use client'

import { PanelLeftOpen } from 'lucide-react'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import type { AgentAccess } from '@/features/catalyst/agent-access'
import { originFromParams, originLabel, type AgentOrigin } from '@/features/catalyst/agent-origin'
import { AgentChatPanel } from '@/features/catalyst/components/agent-page/AgentChatPanel'
import { AgentHome } from '@/features/catalyst/components/agent-page/AgentHome'
import type { RecentChatsProps } from '@/features/catalyst/components/agent-page/AgentRecentChats'
import { AgentSidebar } from '@/features/catalyst/components/agent-page/AgentSidebar'
import {
  AgentUiProvider,
  useAgentUi,
} from '@/features/catalyst/components/agent-page/AgentUiContext'
import { ArticleChatBar } from '@/features/catalyst/components/agent-page/ArticleChatBar'
import { boardTabFrom, type BoardTab } from '@/features/catalyst/components/agent-page/BoardTabs'
import { WorkspacePage } from '@/features/catalyst/components/agent-page/WorkspacePage'
import { useAgentChats } from '@/hooks/useAgentChats'
import { useAgentModeChat } from '@/hooks/useAgentModeChat'
import { useAgentModeProgram } from '@/hooks/useAgentModeProgram'
import type { AgentProgram } from '@/lib/api/agent-mode'

interface AgentWorkspaceProps {
  orgSlug: string
  brandName: string
  onReplayIntro: () => void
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

type LiveChat = ReturnType<typeof useAgentModeChat>

/** Until the program says otherwise, the caller is treated as the owner. */
function accessOf(program: AgentProgram | null): AgentAccess {
  return program?.access ?? 'owner'
}

/** Staff viewing a customer can read the chat but never send into it. */
function chatFor(access: AgentAccess, live: LiveChat): LiveChat {
  return access === 'viewer' ? { ...live, thinking: true } : live
}

function labelOf(origin: AgentOrigin | null): string | undefined {
  return origin ? originLabel(origin) : undefined
}

const TAB_PARAM = 'tab'
const REPORT_PARAM = 'report'
const LATEST = 'latest'

/** The page a link opens directly: `?tab=approvals`, or the weekly email's `?report=<week>`. */
function linkedTab(params: URLSearchParams): BoardTab | undefined {
  return boardTabFrom(params.get(TAB_PARAM)) ?? (params.has(REPORT_PARAM) ? 'report' : undefined)
}

/** The week a `?report=` link names; empty for "latest" or no link. */
function linkedWeek(params: URLSearchParams): string {
  const week = params.get(REPORT_PARAM)
  return week && week !== LATEST ? week : ''
}

/** Keeps `?tab=` in step with the open Workspace page, so a reload or a shared link lands on it. */
function useTabInUrl(): void {
  const { tab, panelOpen } = useAgentUi()
  useEffect(() => {
    const url = new URL(window.location.href)
    if (panelOpen) url.searchParams.set(TAB_PARAM, tab)
    else url.searchParams.delete(TAB_PARAM)
    if (url.href !== window.location.href) window.history.replaceState(null, '', url)
  }, [tab, panelOpen])
}

interface ContentProps {
  orgSlug: string
  brandName: string
  chat: LiveChat
  /** No chat is open and nothing has been asked yet, so the home screen shows. */
  blank: boolean
  home: { askingAbout: string | undefined; recent: RecentChatsProps; reportWeek: string }
}

/** The main area: a Workspace page when one is open, else the home screen or the conversation. */
function Content({ orgSlug, brandName, chat, blank, home }: ContentProps): JSX.Element {
  const { panelOpen } = useAgentUi()
  useTabInUrl()
  if (panelOpen) return <WorkspacePage orgSlug={orgSlug} reportWeek={home.reportWeek} />
  if (blank && !chat.thinking) {
    return (
      <AgentHome
        {...{ orgSlug, brandName }}
        onSend={chat.send}
        busy={chat.thinking}
        askingAbout={home.askingAbout}
        recent={home.recent}
      />
    )
  }
  return <AgentChatPanel orgSlug={orgSlug} brandName={brandName} chat={chat} />
}

interface SidebarBarProps {
  open: boolean | null
  onOpen: () => void
}

/** Shown while the sidebar is away: the one button that brings it back. */
function SidebarBar({ open, onOpen }: SidebarBarProps): JSX.Element {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 ${barClass(open)}`}>
      <button
        type="button"
        onClick={onOpen}
        aria-label="Show sidebar"
        title="Show sidebar"
        className="grid size-8 place-items-center rounded-md text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
      >
        <PanelLeftOpen size={17} strokeWidth={1.7} />
      </button>
      <span className="text-[14px] font-semibold text-[var(--cat-ink)]">Agent mode</span>
    </div>
  )
}

const DESKTOP = '(min-width: 768px)'

interface SidebarState {
  /** The person's choice; null until they make one, when the screen size decides. */
  open: boolean | null
  show: () => void
  hide: () => void
  picked: () => void
}

/**
 * Whether the sidebar shows. Until the person chooses, it is a column on a desktop
 * and away on a phone (CSS decides, so there is no flash). A pick closes the phone's
 * drawer but leaves the desktop's column where it is.
 */
function useSidebar(): SidebarState {
  const [open, setOpen] = useState<boolean | null>(null)
  return {
    open,
    show: () => setOpen(true),
    hide: () => setOpen(false),
    picked: () => {
      if (!window.matchMedia(DESKTOP).matches) setOpen(false)
    },
  }
}

/** The bar that brings the sidebar back shows whenever the sidebar is away. */
function barClass(open: boolean | null): string {
  if (open === null) return 'md:hidden'
  return open ? 'hidden' : ''
}

/** The live chat for this URL, with what the signed-in person may do in it. */
function useShell(orgSlug: string, agentHref: string): ShellState {
  const chatId = chatIdFromPath(usePathname(), agentHref)
  const program = useAgentModeProgram(orgSlug)
  const searchParams = useSearchParams()
  // Set by the dashboard's Agent button: the page the owner came from.
  const origin = originFromParams(searchParams)
  const live = useAgentModeChat({
    orgSlug,
    chatId,
    onStarted: id => window.history.pushState(null, '', `${agentHref}/${id}`),
    origin,
  })
  const access = accessOf(program.program)
  return {
    ...{ chatId, access, searchParams },
    error: program.error,
    chat: chatFor(access, live),
    blank: !chatId && live.messages.length === 0,
    askingAbout: labelOf(origin),
  }
}

interface ShellState {
  chatId: string | undefined
  access: AgentAccess
  searchParams: URLSearchParams
  error: string | null
  chat: LiveChat
  blank: boolean
  askingAbout: string | undefined
}

/**
 * The full-page agent: a sidebar (new chat, every Workspace page, past chats) beside
 * one main area that shows the conversation or the page picked in the sidebar.
 * A new chat moves to its own URL without remounting, so the entrance plays once.
 */
export function AgentWorkspace(props: AgentWorkspaceProps): JSX.Element {
  const { orgSlug, brandName, onReplayIntro } = props
  const agentHref = agentModeHref(orgSlug)
  const chats = useAgentChats(orgSlug)
  const shell = useShell(orgSlug, agentHref)
  const sidebar = useSidebar()
  const { chatId, access, chat, blank, searchParams } = shell
  const recent = { chats, href: (id: string) => `${agentHref}/${id}` }
  const home = { askingAbout: shell.askingAbout, recent, reportWeek: linkedWeek(searchParams) }
  return (
    <AgentUiProvider
      {...{ orgSlug, access }}
      initialTab={linkedTab(searchParams)}
      ask={access === 'viewer' ? undefined : chat.send}
    >
      <main className="flex h-dvh bg-[var(--cat-canvas)]">
        <AgentSidebar
          {...{ agentHref, chats, onReplayIntro }}
          dashboardHref={`/dashboard/${orgSlug}`}
          activeChatId={chatId}
          open={sidebar.open}
          onClose={sidebar.picked}
          onHide={sidebar.hide}
        />
        <div className="relative flex min-w-0 flex-1 flex-col">
          <SidebarBar open={sidebar.open} onOpen={sidebar.show} />
          <ArticleChatBar orgSlug={orgSlug} chat={chats.find(c => c.id === chatId)} />
          {shell.error ? (
            <ProgramNotice message={shell.error} />
          ) : (
            <Content {...{ orgSlug, brandName, chat, blank, home }} />
          )}
        </div>
      </main>
    </AgentUiProvider>
  )
}

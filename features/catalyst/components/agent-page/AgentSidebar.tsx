'use client'

import { ArrowLeft, ChevronDown, PanelLeftClose, Plus } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { SignalorMark } from '@/components/SignalorMark'
import { AgentChatList } from '@/features/catalyst/components/agent-page/AgentChatList'
import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { BoardTabs } from '@/features/catalyst/components/agent-page/BoardTabs'
import { useAgentApprovals } from '@/hooks/useAgentApprovals'
import { useBoardBadges } from '@/hooks/useBoardBadges'
import type { AgentChatSummary } from '@/lib/api/agent-mode-chat'

interface AgentSidebarProps {
  agentHref: string
  dashboardHref: string
  chats: AgentChatSummary[]
  activeChatId: string | undefined
  /** Whether the sidebar shows; null until the person chooses, when the screen size decides. */
  open: boolean | null
  /** After a pick: closes the drawer on a phone, and leaves the sidebar in place on a desktop. */
  onClose: () => void
  /** The sidebar's own button: puts it away on any screen. */
  onHide: () => void
  onReplayIntro: () => void
}

const SECTION_LABEL =
  'flex h-7 w-full items-center justify-between rounded-md px-2.5 text-[12px] text-[var(--cat-ink-3)] hover:text-[var(--cat-ink-2)] focus-visible:ring-2 focus-visible:ring-[#e04a3d]/60 focus-visible:outline-none focus-visible:ring-inset'
const ROW =
  'flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-[13px] text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d]/60 focus-visible:outline-none focus-visible:ring-inset'
const NEW_CHAT =
  'flex h-9 w-full items-center gap-2 rounded-md border border-[var(--cat-border)] bg-[var(--cat-content)] px-2.5 text-[13px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'
/** Unchosen: a column on a desktop, away on a phone. Otherwise as the person chose. */
function frameClass(open: boolean | null): string {
  if (open === null) return 'max-md:hidden'
  return open ? '' : 'hidden'
}

/** A drawer over the page on a phone; a column beside it from `md` up. */
const FRAME =
  'fixed inset-y-0 left-0 z-40 flex w-[264px] shrink-0 flex-col border-r border-[var(--cat-border)] bg-[var(--cat-card)] md:static'

type HeadProps = Pick<AgentSidebarProps, 'agentHref' | 'onHide'> & { toChat: () => void }

function Head({ agentHref, onHide, toChat }: HeadProps): JSX.Element {
  return (
    <div className="px-3 pt-4 pb-3">
      <div className="mb-3 flex items-center justify-between px-1">
        <Link href={agentHref} onClick={toChat} className="flex items-center gap-2">
          <SignalorMark className="text-primary-ink h-6 w-6" />
          <span className="text-[14px] font-semibold text-[var(--cat-ink)]">Agent mode</span>
        </Link>
        <button
          type="button"
          onClick={onHide}
          aria-label="Hide sidebar"
          title="Hide sidebar"
          className="grid size-7 place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
        >
          <PanelLeftClose size={16} strokeWidth={1.7} />
        </button>
      </div>
      <Link href={agentHref} onClick={toChat} className={NEW_CHAT}>
        <Plus size={15} strokeWidth={2.2} aria-hidden="true" /> New chat
      </Link>
    </div>
  )
}

type FootProps = Pick<AgentSidebarProps, 'dashboardHref' | 'onReplayIntro'>

function Foot({ dashboardHref, onReplayIntro }: FootProps): JSX.Element {
  return (
    <div className="border-t border-[var(--cat-border)] px-3 py-2.5">
      <button type="button" onClick={onReplayIntro} className={ROW}>
        Replay intro
      </button>
      <Link href={dashboardHref} className={ROW}>
        <ArrowLeft size={14} aria-hidden="true" /> Back to site
      </Link>
    </div>
  )
}

/** The brand's previous chats, under a heading that folds them away and back. */
function Chats(props: Parameters<typeof AgentChatList>[0]): JSX.Element {
  const [open, setOpen] = useState(true)
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen(now => !now)}
        aria-expanded={open}
        className={SECTION_LABEL}
      >
        Chats
        <ChevronDown
          size={13}
          aria-hidden="true"
          className={`transition-transform duration-150 motion-reduce:transition-none ${open ? '' : '-rotate-90'}`}
        />
      </button>
      {open && <AgentChatList {...props} />}
    </div>
  )
}

/** Behind the open drawer on a phone: a tap on it closes the menu. */
function Scrim({ onClose }: Pick<AgentSidebarProps, 'onClose'>): JSX.Element {
  return (
    <button
      type="button"
      aria-label="Close menu"
      tabIndex={-1}
      onClick={onClose}
      className="fixed inset-0 z-30 bg-black/30 md:hidden"
    />
  )
}

/**
 * The Agent's sidebar: a new chat, every Workspace page, the brand's previous chats,
 * and the way back to the site. Picking a page shows it in the main area; picking a
 * chat (or New chat) returns to the conversation.
 */
export function AgentSidebar(props: AgentSidebarProps): JSX.Element {
  const { agentHref, dashboardHref, chats, activeChatId, open, onClose, onHide } = props
  const { orgSlug, tab, setTab, panelOpen, closePanel } = useAgentUi()
  const badges = useBoardBadges(orgSlug, useAgentApprovals(orgSlug))
  const toChat = (): void => {
    closePanel()
    onClose()
  }
  const openTab: typeof setTab = next => {
    setTab(next)
    onClose()
  }
  return (
    <>
      {open && <Scrim onClose={onClose} />}
      <nav aria-label="Agent" className={`${FRAME} ${frameClass(open)}`}>
        <Head {...{ agentHref, onHide, toChat }} />
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
          <BoardTabs value={panelOpen ? tab : null} onChange={openTab} badges={badges} />
          <Chats
            chats={chats}
            activeChatId={panelOpen ? undefined : activeChatId}
            chatHref={id => `${agentHref}/${id}`}
            onPick={toChat}
          />
        </div>
        <Foot dashboardHref={dashboardHref} onReplayIntro={props.onReplayIntro} />
      </nav>
    </>
  )
}

'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import type { AgentAccess } from '@/features/catalyst/agent-access'
import { HIDDEN_TABS, type BoardTab } from '@/features/catalyst/components/agent-page/BoardTabs'

interface AgentUiState {
  orgSlug: string
  /** How the signed-in person reaches this brand; decides what they may change. */
  access: AgentAccess
  /** The board tab last opened; `setTab` opens the board panel on that tab. */
  tab: BoardTab
  setTab: (tab: BoardTab) => void
  /** Whether the board panel is open over the chat. */
  panelOpen: boolean
  closePanel: () => void
  /** Whether the + (connect tools) panel is open, so the chat can open it ("Connect Gmail"). */
  toolsOpen: boolean
  setToolsOpen: (open: boolean) => void
  /** Sends a message into the open chat, e.g. from an item on the board; null when the person can only read. */
  ask: ((message: string) => void) | null
}

const AgentUiContext = createContext<AgentUiState | null>(null)

interface AgentUiProviderProps {
  orgSlug: string
  /** Defaults to the owner, who can do everything. */
  access?: AgentAccess
  /** The tab to open first, e.g. from a link like `/agent-mode?tab=approvals`. */
  initialTab?: BoardTab
  /** Called after the board panel closes, e.g. to drop a ?tab= link from the URL. */
  onPanelClosed?: () => void
  /** Sends a message into the open chat; left out when the person can only read. */
  ask?: (message: string) => void
  children: ReactNode
}

/** UI state shared between the chat and the board in an open Agent mode chat. */
export function AgentUiProvider({
  orgSlug,
  access = 'owner',
  initialTab,
  onPanelClosed,
  ask = undefined,
  children,
}: AgentUiProviderProps): JSX.Element {
  const [tab, setRawTab] = useState<BoardTab>(
    initialTab && !HIDDEN_TABS.has(initialTab) ? initialTab : 'overview',
  )
  const [toolsOpen, setToolsOpen] = useState(false)
  // A link such as ?tab=approvals arrives with the panel already open.
  const [panelOpen, setPanelOpen] = useState(Boolean(initialTab && !HIDDEN_TABS.has(initialTab)))
  const closePanel = useCallback(() => {
    setPanelOpen(false)
    onPanelClosed?.()
  }, [onPanelClosed])
  // A tab taken off the board can't be opened by a chip, a link or anything else.
  const setTab = useCallback((next: BoardTab) => {
    if (HIDDEN_TABS.has(next)) return
    setRawTab(next)
    setPanelOpen(true)
  }, [])
  const value = useMemo(
    () => ({
      ...{ orgSlug, access, tab, setTab, panelOpen, closePanel, toolsOpen, setToolsOpen },
      ask: ask ?? null,
    }),
    [orgSlug, access, tab, setTab, panelOpen, closePanel, toolsOpen, ask],
  )
  return <AgentUiContext.Provider value={value}>{children}</AgentUiContext.Provider>
}

export function useAgentUi(): AgentUiState {
  const state = useContext(AgentUiContext)
  if (!state) throw new Error('useAgentUi must be used inside AgentUiProvider')
  return state
}

/** The caller's access, or the owner's when used outside an Agent screen (e.g. in a test). */
export function useAgentAccess(): AgentAccess {
  return useContext(AgentUiContext)?.access ?? 'owner'
}

/**
 * Open state for the + panel: shared when inside an open chat, local on the
 * home screen (where there is no chat to open it from).
 */
export function useToolsPanelOpen(): [boolean, (open: boolean) => void] {
  const shared = useContext(AgentUiContext)
  const [local, setLocal] = useState(false)
  return shared ? [shared.toolsOpen, shared.setToolsOpen] : [local, setLocal]
}

/**
 * Opens the Integrations page, where every tool is connected. Null outside an Agent
 * screen (e.g. in a test), so callers can leave the link out.
 */
export function useOpenIntegrations(): (() => void) | null {
  const shared = useContext(AgentUiContext)
  return shared ? () => shared.setTab('integrations') : null
}

/**
 * Sends a message into the open chat and returns to it. Null when the person can only
 * read, or outside an Agent screen.
 */
export function useAskAgent(): ((message: string) => void) | null {
  const shared = useContext(AgentUiContext)
  if (!shared?.ask) return null
  const { ask, closePanel } = shared
  return message => {
    closePanel()
    ask(message)
  }
}

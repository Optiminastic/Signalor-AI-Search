'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import { HIDDEN_TABS, type BoardTab } from '@/features/catalyst/components/agent-page/BoardTabs'

interface AgentUiState {
  orgSlug: string
  /** The open board tab, so the chat can open one ("Open Approvals"). */
  tab: BoardTab
  setTab: (tab: BoardTab) => void
  /** Whether the + (connect tools) panel is open, so the chat can open it ("Connect Gmail"). */
  toolsOpen: boolean
  setToolsOpen: (open: boolean) => void
}

const AgentUiContext = createContext<AgentUiState | null>(null)

interface AgentUiProviderProps {
  orgSlug: string
  /** The tab to open first, e.g. from a link like `/agent-mode?tab=approvals`. */
  initialTab?: BoardTab
  children: ReactNode
}

/** UI state shared between the chat and the board in an open Agent mode chat. */
export function AgentUiProvider({
  orgSlug,
  initialTab,
  children,
}: AgentUiProviderProps): JSX.Element {
  const [tab, setRawTab] = useState<BoardTab>(
    initialTab && !HIDDEN_TABS.has(initialTab) ? initialTab : 'activity',
  )
  const [toolsOpen, setToolsOpen] = useState(false)
  // A tab taken off the board can't be opened by a chip, a link or anything else.
  const setTab = useCallback((next: BoardTab) => {
    if (!HIDDEN_TABS.has(next)) setRawTab(next)
  }, [])
  const value = useMemo(
    () => ({ orgSlug, tab, setTab, toolsOpen, setToolsOpen }),
    [orgSlug, tab, setTab, toolsOpen],
  )
  return <AgentUiContext.Provider value={value}>{children}</AgentUiContext.Provider>
}

export function useAgentUi(): AgentUiState {
  const state = useContext(AgentUiContext)
  if (!state) throw new Error('useAgentUi must be used inside AgentUiProvider')
  return state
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

'use client'

import { PanelLeftOpen } from 'lucide-react'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { BAR_GROUPS } from '@/features/catalyst/components/agent-page/BoardTabs'
import { TabMenu } from '@/features/catalyst/components/agent-page/TabMenu'
import { ThemeToggleButton } from '@/features/catalyst/components/ThemeToggleButton'
import { useAgentApprovals } from '@/hooks/useAgentApprovals'
import { useBoardBadges } from '@/hooks/useBoardBadges'

interface AgentTopBarProps {
  /** The sidebar's state: the person's choice, or null while the screen size decides. */
  sidebarOpen: boolean | null
  onShowSidebar: () => void
}

/** The button that brings the sidebar back shows whenever the sidebar is away. */
function showButtonClass(open: boolean | null): string {
  if (open === null) return 'md:hidden'
  return open ? 'hidden' : ''
}

/**
 * The bar above the main area: the Content and Results pages as two dropdowns, the
 * light/dark switch on the right and, while the sidebar is away, the button that brings it back.
 */
export function AgentTopBar({ sidebarOpen, onShowSidebar }: AgentTopBarProps): JSX.Element {
  const { orgSlug, tab, setTab, panelOpen } = useAgentUi()
  const badges = useBoardBadges(orgSlug, useAgentApprovals(orgSlug))
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-[var(--cat-border)] px-3">
      <button
        type="button"
        onClick={onShowSidebar}
        aria-label="Show sidebar"
        title="Show sidebar"
        className={`grid size-8 place-items-center rounded-md text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none ${showButtonClass(sidebarOpen)}`}
      >
        <PanelLeftOpen size={17} strokeWidth={1.7} />
      </button>
      {BAR_GROUPS.map(group => (
        <TabMenu
          key={group.label}
          group={group}
          value={panelOpen ? tab : null}
          badges={badges}
          onChange={setTab}
        />
      ))}
      <div className="ml-auto">
        <ThemeToggleButton />
      </div>
    </div>
  )
}

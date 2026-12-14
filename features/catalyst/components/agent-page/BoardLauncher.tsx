'use client'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import {
  visibleBoardTabs,
  type BoardBadges,
  type BoardTab,
} from '@/features/catalyst/components/agent-page/BoardTabs'
import { useAgentApprovals } from '@/hooks/useAgentApprovals'
import { useBoardBadges } from '@/hooks/useBoardBadges'

/** How many things on a tab are waiting for the owner, when the tab counts any. */
function waiting(tab: BoardTab, badges: BoardBadges): number {
  if (tab === 'approvals') return badges.awaiting
  if (tab === 'articles') return badges.articles
  if (tab === 'guest') return badges.guest
  return 0
}

/**
 * Shortcuts above the conversation: each opens that part of the board as a panel
 * over the chat, with a count where something is waiting for the owner.
 */
export function BoardLauncher(): JSX.Element {
  const { orgSlug, setTab } = useAgentUi()
  const badges = useBoardBadges(orgSlug, useAgentApprovals(orgSlug))
  return (
    <nav aria-label="Agent board" className="flex flex-wrap gap-1.5 px-5 pb-2">
      {visibleBoardTabs().map(tab => {
        const count = waiting(tab.id, badges)
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTab(tab.id)}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)]/70 px-2.5 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none"
          >
            {tab.label}
            {count > 0 && (
              <span
                className="bg-primary-strong rounded-sm px-1.5 text-[10.5px] leading-[16px] font-semibold text-white tabular-nums"
                aria-label={`${String(count)} waiting for you`}
              >
                {count}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}

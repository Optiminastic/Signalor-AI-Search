'use client'

import { AgentActivityFeed } from '@/features/catalyst/components/agent-page/AgentActivityFeed'
import { AgentLog } from '@/features/catalyst/components/agent-page/AgentLog'
import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { AgentApprovalsPanel } from '@/features/catalyst/components/agent-page/approvals/AgentApprovalsPanel'
import { ArticlesPanel } from '@/features/catalyst/components/agent-page/articles/ArticlesPanel'
import {
  BoardTabs,
  boardPanelId,
  type BoardBadges,
  type BoardTab,
} from '@/features/catalyst/components/agent-page/BoardTabs'
import { GuestPostsPanel } from '@/features/catalyst/components/agent-page/guest-posts/GuestPostsPanel'
import { IndexingPanel } from '@/features/catalyst/components/agent-page/indexing/IndexingPanel'
import { KeywordsPanel } from '@/features/catalyst/components/agent-page/keywords/KeywordsPanel'
import { PromptPresencePanel } from '@/features/catalyst/components/agent-page/prompts/PromptPresencePanel'
import { RunsPanel } from '@/features/catalyst/components/agent-page/runs/RunsPanel'
import { SocialPanel } from '@/features/catalyst/components/agent-page/social/SocialPanel'
import { RankTrackingPanel } from '@/features/catalyst/components/agent-page/tracking/RankTrackingPanel'
import { SideSheet } from '@/features/catalyst/components/SideSheet'
import { useAgentApprovals, type AgentApprovals } from '@/hooks/useAgentApprovals'
import { useBoardBadges } from '@/hooks/useBoardBadges'
import { Sparkles } from '@/lib/icons'

interface AgentCanvasProps {
  orgSlug: string
  thinking: boolean
  lastTools: string[]
}

/** Each tab's heading; the Activity tab's depends on whether the agent is working. */
const HEADINGS: Record<Exclude<BoardTab, 'activity'>, string> = {
  approvals: 'Approvals',
  indexing: 'Indexing on Google',
  articles: 'Articles on signalor.ai sites',
  social: 'Social presence',
  prompts: 'Prompt presence',
  guest: 'Guest posts',
  keywords: 'Keywords on Google',
  tracking: 'Tracking',
  runs: 'What the agent did on its own',
}

function heading(tab: BoardTab, thinking: boolean): string {
  if (tab !== 'activity') return HEADINGS[tab]
  return thinking ? 'Working on it' : 'What the agent did'
}

function BoardHeading({ tab, thinking }: { tab: BoardTab; thinking: boolean }): JSX.Element {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[17px] font-semibold text-[var(--cat-ink)]">{heading(tab, thinking)}</h2>
      {thinking && tab === 'activity' && (
        <span className="cat-agent-scan h-1 w-24 rounded-full" aria-hidden="true" />
      )}
    </div>
  )
}

interface BoardPanelProps extends AgentCanvasProps {
  tab: BoardTab
  approvals: AgentApprovals
}

/** The open tab's content. */
function BoardPanel({
  tab,
  orgSlug,
  approvals,
  thinking,
  lastTools,
}: BoardPanelProps): JSX.Element {
  if (tab === 'articles') return <ArticlesPanel orgSlug={orgSlug} approvals={approvals} />
  if (tab === 'guest') return <GuestPostsPanel orgSlug={orgSlug} />
  if (tab === 'keywords') return <KeywordsPanel orgSlug={orgSlug} />
  if (tab === 'social') return <SocialPanel orgSlug={orgSlug} approvals={approvals} />
  if (tab === 'prompts') return <PromptPresencePanel orgSlug={orgSlug} />
  if (tab === 'approvals') return <AgentApprovalsPanel orgSlug={orgSlug} approvals={approvals} />
  if (tab === 'indexing') return <IndexingPanel orgSlug={orgSlug} />
  if (tab === 'tracking') return <RankTrackingPanel orgSlug={orgSlug} />
  if (tab === 'runs') return <RunsPanel orgSlug={orgSlug} />
  return (
    <>
      <AgentActivityFeed thinking={thinking} lastTools={lastTools} />
      <AgentLog orgSlug={orgSlug} />
    </>
  )
}

function SheetHeader({ badges }: { badges: BoardBadges }): JSX.Element {
  const { tab, setTab } = useAgentUi()
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <BoardTabs value={tab} onChange={setTab} badges={badges} />
      <p className="flex items-center gap-1.5 text-[11px] text-[var(--cat-ink-3)]">
        <Sparkles size={12} /> Updated automatically
      </p>
    </div>
  )
}

/**
 * The board: everything the agent did and the drafts waiting for approval. It opens
 * as a panel over the chat (from the chat's shortcuts, a reply's chips, or a
 * `?tab=` link), so the chat stays the one main surface.
 */
export function AgentCanvas({
  orgSlug,
  thinking,
  lastTools,
}: AgentCanvasProps): JSX.Element | null {
  const { tab, panelOpen, closePanel } = useAgentUi()
  const approvals = useAgentApprovals(orgSlug)
  const badges = useBoardBadges(orgSlug, approvals)
  if (!panelOpen) return null
  return (
    <SideSheet label="Agent board" header={<SheetHeader badges={badges} />} onClose={closePanel}>
      <div className="mx-auto w-full max-w-[1100px] px-6 py-5">
        <BoardHeading tab={tab} thinking={thinking} />
        <div
          className="mt-4"
          role="tabpanel"
          id={boardPanelId(tab)}
          aria-labelledby={`agent-board-tab-${tab}`}
        >
          <BoardPanel {...{ tab, orgSlug, approvals, thinking, lastTools }} />
        </div>
      </div>
    </SideSheet>
  )
}

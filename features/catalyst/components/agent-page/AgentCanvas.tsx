'use client'

import { AgentLog } from '@/features/catalyst/components/agent-page/AgentLog'
import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { AgentApprovalsPanel } from '@/features/catalyst/components/agent-page/approvals/AgentApprovalsPanel'
import { EditingArticleCard } from '@/features/catalyst/components/agent-page/ArticleChatBar'
import { ArticlesPanel } from '@/features/catalyst/components/agent-page/articles/ArticlesPanel'
import {
  BoardTabs,
  boardPanelId,
  type BoardTab,
} from '@/features/catalyst/components/agent-page/BoardTabs'
import { BusinessProfilePanel } from '@/features/catalyst/components/agent-page/business/BusinessProfilePanel'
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
}

/** Each tab's heading. */
const HEADINGS: Record<BoardTab, string> = {
  activity: 'What the agent did',
  approvals: 'Approvals',
  indexing: 'Indexing on Google',
  articles: 'Articles on signalor.ai sites',
  social: 'Social presence',
  business: 'Google Business Profile',
  prompts: 'Prompt presence',
  guest: 'Guest posts',
  keywords: 'Keywords on Google',
  tracking: 'Tracking',
  runs: 'What the agent did on its own',
}

function BoardHeading({ tab }: { tab: BoardTab }): JSX.Element {
  return <h2 className="text-[17px] font-semibold text-[var(--cat-ink)]">{HEADINGS[tab]}</h2>
}

interface BoardPanelProps extends AgentCanvasProps {
  tab: BoardTab
  approvals: AgentApprovals
}

type PanelProps = Pick<BoardPanelProps, 'orgSlug' | 'approvals'>

/** One panel per tab. Typed over every tab, so a new tab without a panel fails to compile. */
const PANELS: Record<BoardTab, (props: PanelProps) => JSX.Element> = {
  articles: ({ orgSlug, approvals }) => (
    <>
      <EditingArticleCard orgSlug={orgSlug} />
      <ArticlesPanel orgSlug={orgSlug} approvals={approvals} />
    </>
  ),
  guest: ({ orgSlug }) => <GuestPostsPanel orgSlug={orgSlug} />,
  keywords: ({ orgSlug }) => <KeywordsPanel orgSlug={orgSlug} />,
  social: ({ orgSlug, approvals }) => <SocialPanel orgSlug={orgSlug} approvals={approvals} />,
  prompts: ({ orgSlug }) => <PromptPresencePanel orgSlug={orgSlug} />,
  business: ({ orgSlug }) => <BusinessProfilePanel orgSlug={orgSlug} />,
  approvals: ({ orgSlug, approvals }) => (
    <AgentApprovalsPanel orgSlug={orgSlug} approvals={approvals} />
  ),
  indexing: ({ orgSlug }) => <IndexingPanel orgSlug={orgSlug} />,
  tracking: ({ orgSlug }) => <RankTrackingPanel orgSlug={orgSlug} />,
  runs: ({ orgSlug }) => <RunsPanel orgSlug={orgSlug} />,
  activity: ({ orgSlug }) => <AgentLog orgSlug={orgSlug} />,
}

/** The open tab's content. */
function BoardPanel({ tab, orgSlug, approvals }: BoardPanelProps): JSX.Element {
  return PANELS[tab]({ orgSlug, approvals })
}

function SheetHeader(): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-[15px] font-semibold text-[var(--cat-ink)]">Workspace</p>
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
export function AgentCanvas({ orgSlug }: AgentCanvasProps): JSX.Element | null {
  const { tab, setTab, panelOpen, closePanel } = useAgentUi()
  const approvals = useAgentApprovals(orgSlug)
  const badges = useBoardBadges(orgSlug, approvals)
  if (!panelOpen) return null
  return (
    <SideSheet label="Agent board" header={<SheetHeader />} onClose={closePanel}>
      <div className="flex min-h-full flex-col md:flex-row">
        <aside className="shrink-0 border-b border-[var(--cat-border)] p-3 md:w-52 md:border-r md:border-b-0">
          <BoardTabs value={tab} onChange={setTab} badges={badges} />
        </aside>
        <div className="min-w-0 flex-1 px-6 py-5">
          <BoardHeading tab={tab} />
          <div
            className="mt-4"
            role="tabpanel"
            id={boardPanelId(tab)}
            aria-labelledby={`agent-board-tab-${tab}`}
          >
            <BoardPanel {...{ tab, orgSlug, approvals }} />
          </div>
        </div>
      </div>
    </SideSheet>
  )
}

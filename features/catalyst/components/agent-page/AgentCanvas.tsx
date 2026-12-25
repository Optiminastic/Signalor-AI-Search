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
import { BrainPanel } from '@/features/catalyst/components/agent-page/brain/BrainPanel'
import { BusinessProfilePanel } from '@/features/catalyst/components/agent-page/business/BusinessProfilePanel'
import { GuestPostsPanel } from '@/features/catalyst/components/agent-page/guest-posts/GuestPostsPanel'
import { IndexingPanel } from '@/features/catalyst/components/agent-page/indexing/IndexingPanel'
import { KeywordsPanel } from '@/features/catalyst/components/agent-page/keywords/KeywordsPanel'
import { OverviewPanel } from '@/features/catalyst/components/agent-page/overview/OverviewPanel'
import { PromptPresencePanel } from '@/features/catalyst/components/agent-page/prompts/PromptPresencePanel'
import { RunsPanel } from '@/features/catalyst/components/agent-page/runs/RunsPanel'
import { SocialPanel } from '@/features/catalyst/components/agent-page/social/SocialPanel'
import { RankTrackingPanel } from '@/features/catalyst/components/agent-page/tracking/RankTrackingPanel'
import { SideSheet, type SheetSize } from '@/features/catalyst/components/SideSheet'
import { useAgentApprovals, type AgentApprovals } from '@/hooks/useAgentApprovals'
import { useBoardBadges } from '@/hooks/useBoardBadges'

interface AgentCanvasProps {
  orgSlug: string
}

/** Each tab's heading. */
const HEADINGS: Record<BoardTab, string> = {
  overview: 'Overview',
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
  brain: 'What the agent knows about your brand',
}

/** Approvals writes its own header (title, purpose and count), so it gets no heading here. */
function BoardHeading({ tab }: { tab: BoardTab }): JSX.Element | null {
  if (tab === 'approvals') return null
  return (
    <h2 className="mb-4 text-[17px] leading-tight font-semibold text-[var(--cat-ink)]">
      {HEADINGS[tab]}
    </h2>
  )
}

/** Lists read well in a narrow drawer; tabs with tables and side-by-side panels get more room. */
const NARROW_TABS: ReadonlySet<BoardTab> = new Set<BoardTab>(['approvals', 'activity', 'runs'])

/** The brain is a map of five columns, so it gets the widest sheet. */
function sheetSize(tab: BoardTab): SheetSize {
  if (tab === 'brain') return 'map'
  return NARROW_TABS.has(tab) ? 'regular' : 'wide'
}

interface BoardPanelProps extends AgentCanvasProps {
  tab: BoardTab
  approvals: AgentApprovals
}

type PanelProps = Pick<BoardPanelProps, 'orgSlug' | 'approvals'>

/** One panel per tab. Typed over every tab, so a new tab without a panel fails to compile. */
const PANELS: Record<BoardTab, (props: PanelProps) => JSX.Element> = {
  overview: ({ orgSlug }) => <OverviewPanel orgSlug={orgSlug} />,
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
  brain: ({ orgSlug }) => <BrainPanel orgSlug={orgSlug} />,
  activity: ({ orgSlug }) => <AgentLog orgSlug={orgSlug} />,
}

/** The open tab's content. */
function BoardPanel({ tab, orgSlug, approvals }: BoardPanelProps): JSX.Element {
  return PANELS[tab]({ orgSlug, approvals })
}

function SheetHeader(): JSX.Element {
  return (
    <div className="flex items-center gap-2.5">
      <p className="text-[14px] font-semibold text-[var(--cat-ink)]">Workspace</p>
      <p className="hidden items-center gap-1.5 text-[11.5px] text-[var(--cat-ink-3)] sm:flex">
        <span aria-hidden className="bg-success size-1.5 rounded-full" /> Updates automatically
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
    <SideSheet
      label="Agent board"
      header={<SheetHeader />}
      onClose={closePanel}
      size={sheetSize(tab)}
    >
      <div className="flex min-h-full flex-col md:flex-row">
        <aside className="shrink-0 border-b border-[var(--cat-border)] bg-[var(--cat-card)] px-2 py-2 md:w-[188px] md:border-r md:border-b-0 md:py-3">
          <BoardTabs value={tab} onChange={setTab} badges={badges} />
        </aside>
        <div className="min-w-0 flex-1 px-5 py-5 md:px-6">
          <BoardHeading tab={tab} />
          <div role="tabpanel" id={boardPanelId(tab)} aria-labelledby={`agent-board-tab-${tab}`}>
            <BoardPanel {...{ tab, orgSlug, approvals }} />
          </div>
        </div>
      </div>
    </SideSheet>
  )
}

'use client'

import { AgentLog } from '@/features/catalyst/components/agent-page/AgentLog'
import { MemoryPage } from '@/features/catalyst/components/agent-page/AgentMemory'
import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { AgentApprovalsPanel } from '@/features/catalyst/components/agent-page/approvals/AgentApprovalsPanel'
import { EditingArticleCard } from '@/features/catalyst/components/agent-page/ArticleChatBar'
import { ArticlesPanel } from '@/features/catalyst/components/agent-page/articles/ArticlesPanel'
import { boardPanelId, type BoardTab } from '@/features/catalyst/components/agent-page/BoardTabs'
import { BrainPanel } from '@/features/catalyst/components/agent-page/brain/BrainPanel'
import { BusinessProfilePanel } from '@/features/catalyst/components/agent-page/business/BusinessProfilePanel'
import { GuestPostsPanel } from '@/features/catalyst/components/agent-page/guest-posts/GuestPostsPanel'
import { IndexingPanel } from '@/features/catalyst/components/agent-page/indexing/IndexingPanel'
import { KeywordsPanel } from '@/features/catalyst/components/agent-page/keywords/KeywordsPanel'
import { OverviewPanel } from '@/features/catalyst/components/agent-page/overview/OverviewPanel'
import { PromptPresencePanel } from '@/features/catalyst/components/agent-page/prompts/PromptPresencePanel'
import { RunsPanel } from '@/features/catalyst/components/agent-page/runs/RunsPanel'
import { SocialPanel } from '@/features/catalyst/components/agent-page/social/SocialPanel'
import { IntegrationsPage } from '@/features/catalyst/components/agent-page/tools/IntegrationsPage'
import { RankTrackingPanel } from '@/features/catalyst/components/agent-page/tracking/RankTrackingPanel'
import { WeeklyReport } from '@/features/catalyst/components/agent-page/WeeklyReport'
import { useAgentApprovals, type AgentApprovals } from '@/hooks/useAgentApprovals'

interface WorkspacePageProps {
  orgSlug: string
  /** The week a `?report=` link names, for the Weekly report page; empty for the latest. */
  reportWeek: string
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
  memory: 'What the agent remembers',
  report: 'Weekly report',
  integrations: 'Integrations',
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

/** Lists read best in a narrow column; the brain is a map and takes the whole page. */
const NARROW_TABS: ReadonlySet<BoardTab> = new Set<BoardTab>([
  'approvals',
  'activity',
  'runs',
  'memory',
  'report',
  'integrations',
])
const WIDTH_NARROW = 'max-w-[820px]'
const WIDTH_WIDE = 'max-w-[1180px]'
const WIDTH_FULL = 'max-w-none'

function pageWidth(tab: BoardTab): string {
  if (tab === 'brain') return WIDTH_FULL
  return NARROW_TABS.has(tab) ? WIDTH_NARROW : WIDTH_WIDE
}

interface PanelProps extends WorkspacePageProps {
  approvals: AgentApprovals
}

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
  memory: ({ orgSlug }) => <MemoryPage orgSlug={orgSlug} />,
  integrations: ({ orgSlug }) => <IntegrationsPage orgSlug={orgSlug} />,
  report: ({ orgSlug, reportWeek }) => <WeeklyReport orgSlug={orgSlug} initialKey={reportWeek} />,
  activity: ({ orgSlug }) => <AgentLog orgSlug={orgSlug} />,
}

/**
 * One Workspace page, filling the main area in place of the chat: everything the
 * agent did and the drafts waiting for approval. The sidebar picks which page; a
 * reply's chips and a `?tab=` link open one directly.
 */
export function WorkspacePage({ orgSlug, reportWeek }: WorkspacePageProps): JSX.Element {
  const { tab } = useAgentUi()
  const approvals = useAgentApprovals(orgSlug)
  return (
    <section aria-label="Workspace" className="cat-agent-enter min-h-0 flex-1 overflow-y-auto">
      <div className={`mx-auto w-full px-5 py-6 md:px-8 ${pageWidth(tab)}`}>
        <BoardHeading tab={tab} />
        <div role="tabpanel" id={boardPanelId(tab)} aria-labelledby={`agent-board-tab-${tab}`}>
          {PANELS[tab]({ orgSlug, reportWeek, approvals })}
        </div>
      </div>
    </section>
  )
}

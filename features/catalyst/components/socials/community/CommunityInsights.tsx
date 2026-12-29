'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { SocialSkeleton } from '@/features/catalyst/components/skeletons/SocialSkeleton'
import { CommunitiesCard } from '@/features/catalyst/components/socials/community/CommunitiesCard'
import { CommunityHeader } from '@/features/catalyst/components/socials/community/CommunityHeader'
import { CommunityStats } from '@/features/catalyst/components/socials/community/CommunityStats'
import { PLATFORM_META } from '@/features/catalyst/components/socials/community/platform-meta'
import { PromptDiscussionsCard } from '@/features/catalyst/components/socials/community/PromptDiscussionsCard'
import { RepliesProvider } from '@/features/catalyst/components/socials/community/RepliesContext'
import { ReplyFacts } from '@/features/catalyst/components/socials/community/ReplyFacts'
import { ShareOfVoiceCard } from '@/features/catalyst/components/socials/community/ShareOfVoiceCard'
import { ThreadListCard } from '@/features/catalyst/components/socials/community/ThreadListCard'
import { TopicWords } from '@/features/catalyst/components/socials/community/TopicWords'
import { useCommunity } from '@/hooks/useCommunity'
import type { CommunityPlatform, CommunityReport } from '@/lib/api/agent-mode-community'

interface CommunityInsightsProps {
  platform: CommunityPlatform
}

function SideColumn({ report }: { report: CommunityReport }): JSX.Element {
  const meta = PLATFORM_META[report.platform]
  return (
    <div className="flex flex-col gap-2">
      <ShareOfVoiceCard voices={report.shareOfVoice} />
      {meta.groupLabel && <CommunitiesCard title={meta.groupLabel} groups={report.communities} />}
      <ThreadListCard
        title="Worth an honest reply"
        hint="Questions where you aren't mentioned yet. Open one for a suggested reply; you decide whether to post it."
        threads={report.opportunities}
        empty="No open questions without you right now."
      />
    </div>
  )
}

function Body({ report }: { report: CommunityReport }): JSX.Element {
  const meta = PLATFORM_META[report.platform]
  const cited = report.threads.filter(t => t.engines.length > 0)
  return (
    <div className="cat-stagger flex flex-col gap-2">
      <CommunityStats summary={report.summary} platformLabel={meta.label} />
      <TopicWords words={report.topicWords} hidden={report.offTopicHidden} />
      <ReplyFacts facts={report.replyFacts} />
      <p className="text-[11.5px] text-[var(--cat-ink-3)]">
        From AI answers and Google results: titles, snippets and links only. Upvotes and comment
        counts aren&apos;t shown because {meta.label} doesn&apos;t allow collecting them without a
        data agreement.
      </p>
      <div className="grid items-start gap-2 xl:grid-cols-3">
        <div className="flex flex-col gap-2 xl:col-span-2">
          <ThreadListCard
            title="Threads AI engines cite"
            threads={cited}
            empty={`No AI answer has cited a ${meta.label} thread for your prompts yet.`}
          />
          <PromptDiscussionsCard
            threads={report.threads}
            platformLabel={meta.label}
            agentMode={report.agentMode}
          />
          <ThreadListCard
            title="What people ask"
            threads={report.questions}
            empty="No questions found yet."
          />
        </div>
        <SideColumn report={report} />
      </div>
    </div>
  )
}

/** Every thread gets reply actions for its platform. */
function PlatformBody({ report }: { report: CommunityReport }): JSX.Element {
  return (
    <RepliesProvider brand={report.brand} platform={report.platform}>
      <Body report={report} />
    </RepliesProvider>
  )
}

/** A Social page: totals, cited threads, prompt discussions, share of voice and reply opportunities. */
export function CommunityInsights({ platform }: CommunityInsightsProps): JSX.Element {
  const { orgSlug, report, isLoading, loadError } = useCommunity(platform)
  return (
    <>
      <CommunityHeader
        platform={platform}
        orgSlug={orgSlug}
        checkedAt={report?.checkedAt ?? null}
        agentMode={report?.agentMode ?? false}
      />
      <div className="-mx-3 mt-3 min-h-0 flex-1 overflow-y-auto px-3">
        <DataState
          isLoading={isLoading}
          skeleton={<SocialSkeleton />}
          isError={Boolean(loadError) || (!isLoading && !report)}
          isEmpty={report?.trackedPrompts === 0}
          emptyTitle="No tracked prompts yet"
          emptyHint="Run an analysis with tracked prompts to see the threads AI engines cite."
        >
          {report && <PlatformBody report={report} />}
        </DataState>
      </div>
    </>
  )
}

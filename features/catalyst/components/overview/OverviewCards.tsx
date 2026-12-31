import { AccessGate } from '@/features/catalyst/components/access/AccessGate'
import { CitationChangesCard } from '@/features/catalyst/components/overview/CitationChangesCard'
import { DomainAnalysisCard } from '@/features/catalyst/components/overview/DomainAnalysisCard'
import { EngineVisibilityCard } from '@/features/catalyst/components/overview/EngineVisibilityCard'
import { ErrorsCard } from '@/features/catalyst/components/overview/ErrorsCard'
import { GeoPillarsSummaryCard } from '@/features/catalyst/components/overview/GeoPillarsSummaryCard'
import { KpiStrip } from '@/features/catalyst/components/overview/KpiStrip'
import { LeaderboardCard } from '@/features/catalyst/components/overview/LeaderboardCard'
import { PromptPerformanceCard } from '@/features/catalyst/components/overview/PromptPerformanceCard'
import { SentimentCard } from '@/features/catalyst/components/overview/SentimentCard'
import type { OverviewData } from '@/hooks/useOverviewData'
import type { SiteErrorsState } from '@/hooks/useSiteErrors'

export interface OverviewContent {
  data: OverviewData
  errors: SiteErrorsState
  /** The analysis the pillars are read from; undefined when there is none. */
  slug: string | undefined
}

interface OverviewCardsProps extends OverviewContent {
  /** Nothing is known yet (first load): every card shows its skeleton. */
  pending?: boolean
}

/** The key numbers, then every card. Each one shows its own skeleton while it loads. */
export function OverviewCards({ data, errors, slug, pending }: OverviewCardsProps): JSX.Element {
  // The Site Audit can replace the ranking, so wait for it rather than show one and swap it.
  const trend = data.layoutReady ? data.trend : { ...data.trend, isLoading: true }
  return (
    <>
      <KpiStrip kpis={data.kpis} />
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <GeoPillarsSummaryCard slug={slug} pending={pending} />
        <LeaderboardCard trend={trend} />
        <ErrorsCard state={errors} />
      </div>
      {/* Engine 30% / sentiment 20% / prompts 50% on the widest screens; below that prompts goes full width. */}
      <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_minmax(0,5fr)]">
        <AccessGate card section="trends" label="Engine visibility">
          <EngineVisibilityCard trend={trend} />
        </AccessGate>
        <AccessGate card section="prompts" label="Sentiment">
          <SentimentCard sentiment={data.sentiment} />
        </AccessGate>
        <div className="flex xl:col-span-2 2xl:col-span-1 [&>*]:flex-1">
          <AccessGate card section="prompts" label="Prompts">
            <PromptPerformanceCard
              prompts={data.prompts}
              engineOrder={data.trend.engines.map(e => e.engine)}
            />
          </AccessGate>
        </div>
      </div>
      {/* Citation changes and domain analysis side by side on wide screens, stacked below. */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <AccessGate card section="cited_urls" label="Citations">
          <CitationChangesCard changes={data.changes} />
        </AccessGate>
        <AccessGate card section="competitors" label="Domain analysis">
          <DomainAnalysisCard view={data.domains} />
        </AccessGate>
      </div>
    </>
  )
}

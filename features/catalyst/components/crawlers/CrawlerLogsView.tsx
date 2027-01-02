'use client'

import Link from 'next/link'

import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { AiCitedPagesCard } from '@/features/catalyst/components/crawlers/AiCitedPagesCard'
import { CrawlerActivityChart } from '@/features/catalyst/components/crawlers/CrawlerActivityChart'
import {
  TopCrawlersCard,
  TopPagesCard,
} from '@/features/catalyst/components/crawlers/CrawlerBreakdownCards'
import { GeoPillarsCard } from '@/features/catalyst/components/crawlers/GeoPillarsCard'
import { NoBotVisits } from '@/features/catalyst/components/crawlers/NoBotVisits'
import { PagesByBotCard } from '@/features/catalyst/components/crawlers/PagesByBotCard'
import { Draw } from '@/features/catalyst/components/Draw'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCrawlerLogs, type CrawlerLogsData } from '@/hooks/useCrawlerLogs'

function LegendDot({ color, children }: { color: string; children: string }): JSX.Element {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--cat-ink-2)]">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {children}
    </span>
  )
}

function ActivityCard({ data }: { data: CrawlerLogsData }): JSX.Element {
  return (
    <Card>
      <CardHead title="AI crawler activity" />
      <div className="mb-1 flex flex-wrap items-center gap-3">
        {data.bots.slice(0, 8).map(bot => (
          <LegendDot key={bot.bot} color={bot.color}>
            {bot.label}
          </LegendDot>
        ))}
        <span className="ml-auto text-[11px] text-[var(--cat-ink-3)]">
          Hits per day · last 30 days · {data.raw.total_hits} total
        </span>
      </div>
      <CrawlerActivityChart
        days={data.days}
        colors={data.bots.map(b => b.color)}
        max={data.maxDay}
      />
    </Card>
  )
}

/** The AI bot visits a connected site has sent us. */
function VisitLogs({ data }: { data: CrawlerLogsData }): JSX.Element {
  return (
    <Draw name="crawlers" className="cat-stagger flex flex-col gap-2">
      <ActivityCard data={data} />
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <TopCrawlersCard bots={data.bots} />
        <TopPagesCard data={data} />
      </div>
      <PagesByBotCard data={data} />
    </Draw>
  )
}

/** Website > AI readiness: the GEO pillars, then AI bot visits for sites that send them. */
export function CrawlerLogsView(): JSX.Element {
  const { slug } = useActiveProject()
  const { data } = useCrawlerLogs(slug)
  const brandPath = useBrandPath()

  return (
    <>
      <div className="cat-rise flex shrink-0 flex-wrap items-center gap-3 border-b border-[var(--cat-border)] pb-4">
        <div className="min-w-0">
          <h1 className="text-[19px] font-bold tracking-tight text-[var(--cat-ink)]">
            AI readiness
          </h1>
          <p className="text-[13px] text-[var(--cat-ink-2)]">
            How ready your site is for AI engines, and which AI bots can read it
          </p>
        </div>
        <Link
          href={`${brandPath('visibility')}?tab=visibility&view=cited-urls`}
          className="ml-auto text-[13px] font-medium text-[var(--cat-ink)] underline underline-offset-2"
        >
          Compare with the pages AI cites
        </Link>
      </div>
      <div className="-mx-3 mt-3 min-h-0 flex-1 overflow-y-auto px-3">
        <div className="cat-stagger mb-2">
          <GeoPillarsCard slug={slug} />
        </div>
        <div className="cat-stagger mb-2">
          <AiCitedPagesCard />
        </div>
        {data && (data.raw.total_hits > 0 ? <VisitLogs data={data} /> : <NoBotVisits />)}
      </div>
    </>
  )
}

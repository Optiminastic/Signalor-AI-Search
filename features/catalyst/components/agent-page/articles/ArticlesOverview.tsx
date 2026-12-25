'use client'

import { CalendarDays, FileCheck, Inbox, Search } from 'lucide-react'

import { localToday } from '@/features/catalyst/calendar/calendar-model'
import {
  googleClicks,
  googleSplit,
  publishedByDay,
  stageSplit,
  toReview,
  type ArticleData,
} from '@/features/catalyst/components/agent-page/articles/articles-model'
import {
  countOf,
  total,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { DayBars } from '@/features/catalyst/components/agent-page/charts/DayBars'
import { Donut } from '@/features/catalyst/components/agent-page/charts/Donut'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import { BLUE, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'
import { useSatelliteRanks } from '@/hooks/useSatelliteRanks'
import { useSatelliteTopics } from '@/hooks/useSatelliteTopics'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'
import type { SatelliteArticle } from '@/lib/api/agent-mode-satellite'

interface ArticlesOverviewProps {
  orgSlug: string
  /** Article drafts awaiting the owner, and approved ones not published yet. */
  drafts: AgentAction[]
}

const DAYS = 28
/** Shown for a figure whose data has not arrived, so it never reads as a real zero. */
const PENDING = '-'
const PENDING_NOTE = 'not loaded yet'
const EMPTY = 'py-6 text-center text-[12.5px] text-[var(--cat-ink-3)]'

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many
}

interface FiguresProps {
  data: ArticleData
  stages: Slice[]
  /** False until the published articles have loaded. */
  ranked: boolean
}

function Figures({ data, stages, ranked }: FiguresProps): JSX.Element {
  const waiting = toReview(data.drafts).length
  const live = data.published.length
  const onGoogle = countOf(googleSplit(data.published), 'indexed')
  const clicks = googleClicks(data.published)
  const skipped = countOf(stages, 'skipped')
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <StatTile
        {...{ label: 'To review', value: String(waiting), icon: Inbox, color: YELLOW }}
        note={plural(waiting, 'draft needs you', 'drafts need you')}
      />
      <StatTile
        {...{ label: 'Planned this month', icon: CalendarDays, color: BLUE }}
        value={String(total(stages) - skipped)}
        note={skipped > 0 ? `${String(skipped)} skipped` : 'one every 3 days'}
      />
      <StatTile
        {...{ label: 'Published', icon: FileCheck, color: GREEN }}
        value={ranked ? String(live) : PENDING}
        note={ranked ? plural(live, 'article live', 'articles live') : PENDING_NOTE}
      />
      <StatTile
        {...{ label: 'On Google', icon: Search, color: PURPLE }}
        value={ranked ? String(onGoogle) : PENDING}
        note={
          ranked ? `${String(clicks)} ${plural(clicks, 'click', 'clicks')} so far` : PENDING_NOTE
        }
      />
    </div>
  )
}

/** The month's topics by where each stands, as a ring with its key. */
function TopicsCard({ stages }: { stages: Slice[] }): JSX.Element {
  const all = total(stages)
  return (
    <ChartCard title="This month's topics" note="Where each planned article stands">
      {all === 0 ? (
        <p className={EMPTY}>No topics planned yet. The Agent plans them after an analysis.</p>
      ) : (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Donut slices={stages} value={String(all)} caption={plural(all, 'topic', 'topics')} />
          <div className="min-w-40 flex-1">
            <Legend slices={stages} />
          </div>
        </div>
      )}
    </ChartCard>
  )
}

/** Articles going live day by day, then how Google treats the live ones. */
function PublishedCard({ published }: { published: SatelliteArticle[] }): JSX.Element {
  const google = googleSplit(published)
  return (
    <ChartCard title="Published articles" note={`Each day of the last ${String(DAYS)}`}>
      {published.length === 0 ? (
        <p className={EMPTY}>Nothing is live yet. An article is published once you approve it.</p>
      ) : (
        <div className="flex flex-col gap-4">
          <DayBars days={publishedByDay(published, localToday(), DAYS)} color={GREEN} />
          <SplitTicks slices={google} />
          <Legend slices={google} />
        </div>
      )}
    </ChartCard>
  )
}

/**
 * The Articles tab at a glance: what waits for the owner, how the month's topics are
 * moving, and how the published articles do on Google. Each figure is counted from the
 * drafts, topics and published articles the tab already loads.
 */
export function ArticlesOverview({ orgSlug, drafts }: ArticlesOverviewProps): JSX.Element {
  const topics = useSatelliteTopics(orgSlug).topics
  const ranks = useSatelliteRanks(orgSlug).data
  const data = { topics, drafts, published: ranks?.articles ?? [] }
  const stages = stageSplit(data)
  return (
    <div className="flex flex-col gap-2">
      <Figures data={data} stages={stages} ranked={ranks !== null} />
      <div className="grid gap-2 lg:grid-cols-2">
        <TopicsCard stages={stages} />
        <PublishedCard published={data.published} />
      </div>
    </div>
  )
}

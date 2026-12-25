import { ArrowDown, ArrowUp, Search, Trophy } from 'lucide-react'

import {
  countOf,
  total,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import {
  averagePosition,
  keywordMoves,
  positionBands,
  topTenTrend,
} from '@/features/catalyst/components/agent-page/tracking/tracking-model'
import { BLUE, GREEN, NEG, PURPLE } from '@/features/catalyst/constants'
import type { RankTracking } from '@/lib/api/agent-mode-rank-tracking'

interface SeoOverviewProps {
  report: RankTracking
}

interface TilesProps {
  report: RankTracking
  bands: Slice[]
}

/** The brand's own keywords at a glance: how many, how many rank well, and how they moved. */
function Tiles({ report, bands }: TilesProps): JSX.Element {
  const topThree = countOf(bands, 'top3')
  const topTen = topThree + countOf(bands, 'top10')
  const moves = keywordMoves(report)
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <StatTile
        {...{ label: 'Keywords tracked', value: String(report.keywords.length), icon: Search }}
        color={PURPLE}
        note={`${String(total(bands))} checked this week`}
      />
      <StatTile
        {...{ label: 'In the top 10', value: String(topTen), icon: Trophy, color: GREEN }}
        note={`${String(topThree)} in the top 3`}
        trend={topTenTrend(report)}
      />
      <StatTile
        {...{ label: 'Moved up', value: String(moves.up), icon: ArrowUp, color: BLUE }}
        note="since last week"
      />
      <StatTile
        {...{ label: 'Moved down', value: String(moves.down), icon: ArrowDown, color: NEG }}
        note="since last week"
      />
    </div>
  )
}

function Average({ position }: { position: number | null }): JSX.Element | null {
  if (position === null) return null
  return (
    <p className="shrink-0 text-[13px] text-[var(--cat-ink-2)]">
      average{' '}
      <span className="text-[22px] font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
        #{position}
      </span>
    </p>
  )
}

/**
 * The SEO view's own figures: the brand's tracked keywords, how many are in Google's
 * top 10, how they moved this week, and all of them split by position band.
 * Nothing is shown before the first Google check.
 */
export function SeoOverview({ report }: SeoOverviewProps): JSX.Element | null {
  const bands = positionBands(report)
  if (bands.length === 0) return null
  return (
    <div className="flex flex-col gap-2">
      <Tiles report={report} bands={bands} />
      <ChartCard
        title="Where your keywords rank"
        note="Your Google position for each tracked keyword"
        aside={<Average position={averagePosition(report)} />}
      >
        <SplitTicks slices={bands} />
        <div className="mt-4">
          <Legend slices={bands} columns={2} />
        </div>
      </ChartCard>
    </div>
  )
}

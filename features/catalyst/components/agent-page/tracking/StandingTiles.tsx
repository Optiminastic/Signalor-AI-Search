import { Medal, PieChart, Swords, TrendingDown, TrendingUp } from 'lucide-react'

import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import type { TrackingTab } from '@/features/catalyst/components/agent-page/tracking/tracking-data'
import {
  standing,
  type Standing,
} from '@/features/catalyst/components/agent-page/tracking/tracking-model'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { RankTracking } from '@/lib/api/agent-mode-rank-tracking'

interface StandingTilesProps {
  tab: TrackingTab
  report: RankTracking
}

/** What the brand's share is a share of, on each view. */
const SHARE_OF: Record<TrackingTab, string> = {
  seo: 'of keywords in the top 10',
  geo: 'of AI answers mention you',
  brand: 'of all mentions this week',
}

function ChangeTile({ change }: { change: number | null }): JSX.Element {
  const fell = change !== null && change < 0
  const value = change === null ? '-' : `${change > 0 ? '+' : ''}${String(change)}`
  return (
    <StatTile
      {...{ label: 'Change', value, icon: fell ? TrendingDown : TrendingUp }}
      color={fell ? NEG : GREEN}
      note={change === null ? 'no earlier week yet' : 'points since last week'}
    />
  )
}

function RivalTile({ rival }: { rival: NonNullable<Standing['rival']> }): JSX.Element {
  return (
    <StatTile
      {...{ label: 'Top competitor', value: `${String(rival.share)}%`, icon: Swords }}
      color={YELLOW}
      note={rival.name}
    />
  )
}

/**
 * Where the brand stands against its competitors on one view: its share this week
 * with the weekly trend, the change, its place, and the strongest competitor.
 * Nothing is shown before the first week is measured.
 */
export function StandingTiles({ tab, report }: StandingTilesProps): JSX.Element | null {
  const own = standing(tab, report)
  if (!own) return null
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <StatTile
        {...{ label: 'Your share', value: `${String(own.share)}%`, icon: PieChart, color: BLUE }}
        note={SHARE_OF[tab]}
        trend={own.trend}
      />
      <ChangeTile change={own.change} />
      <StatTile
        {...{ label: 'Your place', value: `#${String(own.rank)}`, icon: Medal, color: PURPLE }}
        note={`of ${String(own.players)} brands tracked`}
      />
      {own.rival && <RivalTile rival={own.rival} />}
    </div>
  )
}

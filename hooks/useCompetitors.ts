'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { domainOf, relationFor, type Competitor } from '@/features/catalyst/competitors-data'
import { BRAND, competitorColor } from '@/features/catalyst/constants'
import { getCompetitors, type Competitor as ApiCompetitor } from '@/lib/api/analyzer'
import type { VisibilityLeader } from '@/lib/api/kpis'
import { queryKeys } from '@/lib/query-keys'

/** The signed-in user's own brand, surfaced as the first ("mine") card. */
export interface MineBrand {
  name: string
  url: string
}

interface AdaptOptions {
  mine: MineBrand | undefined
  /** AI visibility of the brand and each rival over the live prompt answers. */
  leaderboard: VisibilityLeader[]
}

const nameKey = (name: string): string => name.trim().toLowerCase()

/**
 * A rival's AI visibility: the live leaderboard's (the Overview's formula), else the
 * visibility the analysis stored on it.
 */
export function rivalScore(competitor: ApiCompetitor, leaderboard: VisibilityLeader[]): number {
  const live = leaderboard.find(l => !l.is_you && nameKey(l.name) === nameKey(competitor.name))
  return Math.round(live?.visibility ?? competitor.relevance_score ?? 0)
}

/** The brand's own AI visibility: the same number as the Overview tile. */
export function brandScore(leaderboard: VisibilityLeader[]): number {
  return Math.round(leaderboard.find(l => l.is_you)?.visibility ?? 0)
}

function adapt(apiComps: ApiCompetitor[], { mine, leaderboard }: AdaptOptions): Competitor[] {
  const out: Competitor[] = []
  if (mine) {
    out.push({
      name: mine.name,
      initial: (mine.name[0] ?? '?').toUpperCase(),
      color: BRAND,
      domain: domainOf(mine.url),
      score: brandScore(leaderboard),
      relation: 'mine',
      positioning: '',
    })
  }
  apiComps.forEach((competitor, index) => {
    out.push({
      id: competitor.id,
      name: competitor.name,
      initial: (competitor.name[0] ?? '?').toUpperCase(),
      color: competitorColor(index),
      domain: domainOf(competitor.url),
      score: rivalScore(competitor, leaderboard),
      relation: relationFor(competitor.tier),
      positioning: competitor.positioning,
    })
  })
  return out
}

interface UseCompetitorsOptions {
  slug: string | undefined
  mine: MineBrand | undefined
  leaderboard: VisibilityLeader[]
}

interface UseCompetitorsResult {
  data: Competitor[] | undefined
  isLoading: boolean
  isError: boolean
}

/** Fetches discovered competitors for a run slug and prepends the user's brand. */
export function useCompetitors({
  slug,
  mine,
  leaderboard,
}: UseCompetitorsOptions): UseCompetitorsResult {
  const query = useQuery({
    queryKey: queryKeys.catalyst.competitors(slug ?? ''),
    enabled: Boolean(slug),
    queryFn: () => getCompetitors(slug as string),
  })

  const data = useMemo(
    () => (query.data ? adapt(query.data, { mine, leaderboard }) : undefined),
    [query.data, mine, leaderboard],
  )

  return { data, isLoading: query.isLoading, isError: query.isError }
}

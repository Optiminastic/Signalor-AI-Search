/**
 * Site Audit Overview data -> the shapes the existing Overview cards already take.
 * Pure: no React, no fetching. The cards stay exactly as they are; only their data
 * source changes (docs/site-audit/PLAN.md in ranking-be).
 */
import { domainOf } from '@/features/catalyst/competitors-data'
import { overviewColor } from '@/features/catalyst/constants'
import type { ChangeRow } from '@/features/catalyst/overview-citation-changes'
import { engineKey, type EngineEntry } from '@/features/catalyst/overview-engines'
import type { SiteErrors } from '@/features/catalyst/overview-errors'
import { niceMax, type LeaderEntry, type PlayerSeries } from '@/features/catalyst/overview-metrics'
import type {
  EngineHit,
  PromptEntry,
  PromptPerformance,
} from '@/features/catalyst/overview-prompts'
import { rankedPosition } from '@/features/catalyst/rank-position'
import type { Kpi } from '@/hooks/useOverviewKpis'
import type { SiteAuditPoint } from '@/hooks/useSiteAuditHistory'
import type { VisibilityLeader } from '@/lib/api/kpis'
import type { SiteAuditOverview } from '@/lib/api/siteAudit'

/** Players drawn on the chart next to the brand (the Overview shows the brand + four). */
const CHART_PLAYERS = 5
/** Brands outside the chart's series get a neutral dot (as in overview-metrics). */
const NEUTRAL = '#a1a1aa'
const TOP_ERRORS = 6

type Leader = SiteAuditOverview['leaderboard'][number]
type PromptRow = NonNullable<SiteAuditOverview['prompt_performance']>['top'][number]

export { engineKey }

const playerKey = (name: string): string => name.toLowerCase()

/** The player's site for its logo: the one the Site Audit reported, else the brand's own. */
function playerDomain(l: Leader, ov: SiteAuditOverview): string {
  return l.domain || (l.is_you ? (ov.domain ?? '') : '')
}

/** KPIs the live prompt answers are the source of; the analysis snapshot only stands in. */
const LIVE_FIRST: ReadonlySet<Kpi['key']> = new Set(['visibility', 'sov', 'citations'])

/**
 * The live prompt-tracking visibility, share of voice and citation share, with the
 * Site Audit's snapshot standing in only while there are no live answers yet. The live
 * numbers follow prompts added or re-run in Signals, and match Competitors and Trends.
 */
export function siteAuditKpis(kpis: Kpi[], ov: SiteAuditOverview): Kpi[] {
  const now = ov.kpis
  if (!now) return kpis
  const before = ov.kpis_previous
  const values: Partial<Record<Kpi['key'], [number | null, number | null]>> = {
    visibility: [now.ai_visibility, before?.ai_visibility ?? null],
    sov: [now.share_of_voice, before?.share_of_voice ?? null],
    citations: [now.citation_share, before?.citation_share ?? null],
  }
  return kpis.map(kpi => {
    const pair = values[kpi.key]
    if (!pair) return kpi // sentiment and AI traffic keep their own sources
    if (LIVE_FIRST.has(kpi.key) && kpi.state !== 'empty') return kpi
    const [value, previous] = pair
    return {
      ...kpi,
      detail: undefined, // the answer counts describe the live answers, not this snapshot
      value,
      previous: value === null ? null : previous,
      state: value === null ? 'empty' : 'ready',
    }
  })
}

/** Brand first, then the most visible competitors, each with its colour. */
function chartPlayers(leaders: Leader[]): Leader[] {
  const brand = leaders.filter(l => l.is_you)
  const rivals = leaders.filter(l => !l.is_you).slice(0, CHART_PLAYERS - brand.length)
  return [...brand, ...rivals]
}

/** A player's visibility in one analysis; null when it was not on that analysis's leaderboard. */
function visibilityIn(ov: SiteAuditOverview, player: Leader): number | null {
  const found = player.is_you
    ? ov.leaderboard.find(l => l.is_you)
    : ov.leaderboard.find(l => !l.is_you && playerKey(l.name) === playerKey(player.name))
  return found ? found.visibility : null
}

/**
 * The brand plus the top competitors of the latest analysis, one point per Site Audit
 * analysis (oldest first). As in the tracked chart (overview-metrics trendSeries), only
 * players present in every analysis are drawn, so no bar holds an invented value.
 */
export function siteAuditSeries(points: SiteAuditPoint[]): PlayerSeries[] {
  const latest = points.at(-1)?.overview
  if (!latest) return []
  return chartPlayers(latest.leaderboard)
    .map(l => ({ player: l, values: points.map(p => visibilityIn(p.overview, l)) }))
    .filter((row): row is { player: Leader; values: number[] } => row.values.every(v => v !== null))
    .map(({ player, values }, i) => ({
      key: playerKey(player.name),
      label: player.name,
      domain: playerDomain(player, latest),
      color: overviewColor(i),
      points: values,
      isBrand: player.is_you,
    }))
}

/** The live leaderboard (the same answers as the KPIs) in the card's shape. */
function liveLeaders(live: VisibilityLeader[], colors: Map<string, string>): LeaderEntry[] {
  return live.map(l => ({
    key: playerKey(l.name),
    name: l.name,
    domain: domainOf(l.url),
    isBrand: l.is_you,
    value: l.visibility ?? 0,
    previous: null,
    color: colors.get(playerKey(l.name)) ?? NEUTRAL,
    named: l.naming,
    of: l.answers,
  }))
}

/** The leaderboard: live when there are answers, else the analysis snapshot. */
export function siteAuditLeaders(
  ov: SiteAuditOverview,
  series: PlayerSeries[],
  live: VisibilityLeader[] = [],
): LeaderEntry[] {
  const colors = new Map(series.map(s => [s.key, s.color]))
  if (live.some(l => l.visibility !== null)) return liveLeaders(live, colors)
  return ov.leaderboard.map(l => ({
    key: playerKey(l.name),
    name: l.name,
    domain: playerDomain(l, ov),
    isBrand: l.is_you,
    value: l.visibility,
    previous: l.previous,
    color: colors.get(playerKey(l.name)) ?? NEUTRAL,
  }))
}

export function siteAuditEngines(ov: SiteAuditOverview): EngineEntry[] {
  return ov.engines.map(e => ({
    engine: engineKey(e.engine),
    value: e.visibility,
    previous: null,
    // No answer there named you, so there is nothing to rank (it would read #1 when every
    // brand scored 0).
    rank: e.visibility > 0 ? e.rank : null,
    of: e.of,
  }))
}

/** The chart's y-axis top, fitted to the tallest stacked bar. */
export function siteAuditYMax(series: PlayerSeries[]): number {
  const totals = (series[0]?.points ?? []).map((_, i) =>
    series.reduce((sum, s) => sum + (s.points[i] ?? 0), 0),
  )
  return niceMax([{ points: totals }])
}

function hitsFor(row: PromptRow, engines: string[]): EngineHit[] {
  const byKey = new Map(Object.entries(row.engines).map(([e, named]) => [engineKey(e), named]))
  return engines.map(e => {
    const named = byKey.get(e)
    if (named === undefined) return 'none'
    return named ? 'named' : 'missed'
  })
}

export function siteAuditPrompts(ov: SiteAuditOverview): PromptPerformance {
  const pp = ov.prompt_performance
  const rows = pp?.rows ?? pp?.top ?? []
  const engines = [...new Set(rows.flatMap(r => Object.keys(r.engines).map(engineKey)))]
  const prompts: PromptEntry[] = rows
    .map((r, i) => ({
      id: i,
      prompt: r.prompt ?? '',
      visibility: r.visibility,
      avgPosition: rankedPosition(r.position),
      hits: hitsFor(r, engines),
    }))
    .sort((a, b) => b.visibility - a.visibility || (a.avgPosition ?? 99) - (b.avgPosition ?? 99))
  return { engines, prompts, named: prompts.filter(p => p.visibility > 0).length }
}

export function siteAuditChanges(ov: SiteAuditOverview): {
  rows: ChangeRow[]
  hasPrevious: boolean
} {
  const c = ov.citations
  if (!c) return { rows: [], hasPrevious: false }
  const rows = c.sources.map(s => ({
    domain: s.domain,
    isBrand: s.is_you,
    isCompetitor: s.is_competitor,
    count: s.count,
    share: s.share,
    coverage: null,
    previousShare: s.change === null ? null : Math.round((s.share - s.change) * 10) / 10,
    change: s.change,
    status: s.status,
  }))
  return { rows, hasPrevious: c.has_previous }
}

/** Errors from every crawler the Site Audit ran (CodoSEO, SiteOne, LibreCrawl, Lighthouse). */
export function siteAuditErrors(ov: SiteAuditOverview): SiteErrors | null {
  const e = ov.errors
  if (!e) return null
  return {
    ...e.counts,
    top: e.top
      .filter(t => t.text)
      .slice(0, TOP_ERRORS)
      .map(t => ({ severity: t.severity, text: t.text ?? '' })),
    brokenLinks: e.broken_links,
    redirects: e.redirects,
    security: e.security,
    pagesCrawled: e.pages_crawled,
  }
}

export interface PillarScore {
  key: string
  label: string
  /** 0-100. */
  value: number
}

/**
 * AI visibility is left out of the rings: it is the headline KPI tile already, and its
 * tiny value next to the site pillars read as a broken ring.
 */
const LEFT_OUT = new Set(['ai_visibility'])

/** The site's GEO pillars the Site Audit scored (pillars it could not measure are left out). */
export function siteAuditPillars(ov: SiteAuditOverview): PillarScore[] {
  return ov.signalor.pillars
    .filter((p): p is typeof p & { score: number } => p.score !== null && !LEFT_OUT.has(p.key))
    .map(p => ({ key: p.key, label: p.label, value: p.score }))
}

interface PromptsSource {
  data: PromptPerformance
  isLoading: boolean
  isError: boolean
}

/**
 * The tracked prompts as they are now (the Prompts page's list, so a deleted prompt
 * goes and a new one shows at once); the analysis snapshot only while none are tracked.
 */
export function livePromptsFirst(live: PromptsSource, snapshot: PromptPerformance): PromptsSource {
  if (live.isLoading || live.data.prompts.length > 0) return live
  return { data: snapshot, isLoading: false, isError: false }
}

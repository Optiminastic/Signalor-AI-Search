import type { AiUsage, AiUsageJob } from '@/lib/api/account-settings'

import { daysBetween, niceMax, type DailyChart, type DailySeries } from './daily-chart'

const COLORS: Record<string, string> = {
  agent: 'var(--cat-engine-1)',
  content: 'var(--cat-engine-2)',
  analysis: 'var(--cat-engine-3)',
  other: 'var(--cat-engine-4)',
}
const NO_COLOR = 'var(--cat-ink-3)'

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

/** 1234567 -> "1.2M": tokens run into millions, where the digits stop being readable. */
export const formatTokens = (tokens: number): string => compact.format(tokens)

export const tokensOf = (job: AiUsageJob): number => job.tokens_in + job.tokens_out
const sum = (jobs: readonly AiUsageJob[]): number => jobs.reduce((n, j) => n + tokensOf(j), 0)

export interface GroupTotal extends DailySeries {
  key: string
  tokens: number
  /** Share of all tokens, 0 to 100. */
  share: number
}

/** Each kind of work with its tokens, in a fixed order so colours never move. */
export function groupTotals({ groups, jobs }: AiUsage): GroupTotal[] {
  const all = sum(jobs)
  return groups.map(({ key, label }) => {
    const tokens = sum(jobs.filter(j => j.group === key))
    const share = all ? Math.round((tokens / all) * 100) : 0
    return { key, name: label, color: COLORS[key] ?? NO_COLOR, tokens, share }
  })
}

/** The jobs of one kind of work, or all of them for null. */
export function jobsIn(usage: AiUsage, group: string | null): AiUsageJob[] {
  return group ? usage.jobs.filter(j => j.group === group) : usage.jobs
}

/** One bar per day of the window, split by kind of work. */
export function usageChart(usage: AiUsage, group: string | null): DailyChart {
  const series = groupTotals(usage).filter(g => g.tokens > 0 && (!group || g.key === group))
  const bars = daysBetween(usage.start, usage.end).map(date => {
    const today = usage.jobs.filter(j => j.date === date)
    const parts = series
      .map(s => ({ series: s, value: sum(today.filter(j => j.group === s.key)) }))
      .filter(p => p.value > 0)
    return { date, parts, total: parts.reduce((n, p) => n + p.value, 0) }
  })
  return {
    series,
    bars,
    max: niceMax(Math.max(0, ...bars.map(b => b.total))),
    total: bars.reduce((n, b) => n + b.total, 0),
  }
}

export interface UsageDay {
  date: string
  tokens: number
  times: number
  jobs: AiUsageJob[]
}

/** The days with AI work, newest first, each with its jobs from biggest to smallest. */
export function usageDays(jobs: readonly AiUsageJob[]): UsageDay[] {
  const dates = [...new Set(jobs.map(j => j.date))].sort((a, b) => b.localeCompare(a))
  return dates.map(date => {
    const own = jobs.filter(j => j.date === date).sort((a, b) => tokensOf(b) - tokensOf(a))
    return { date, tokens: sum(own), times: own.reduce((n, j) => n + j.times, 0), jobs: own }
  })
}

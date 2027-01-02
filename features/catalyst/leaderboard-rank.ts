import type { LeaderEntry } from '@/features/catalyst/overview-metrics'

/** A brand's place on the leaderboard and, in words, why it is there. */
export interface RankedLeader {
  entry: LeaderEntry
  /** 1 for the top brand; brands with equal visibility share a rank and the next one skips. */
  rank: number
  why: string
}

/**
 * The one number a brand is ranked on: AI visibility, the answers that name it over all the
 * tracked answers. Counts are exact; the percentage (rounded to a decimal) is the fallback.
 */
function visibilityOf(e: LeaderEntry): number {
  return e.named !== undefined && e.of ? e.named / e.of : e.value / 100
}

const byName = (a: LeaderEntry, b: LeaderEntry): number =>
  a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })

/** Highest visibility first. A tie has no favourite: tied brands are listed by name. */
function ordered(entries: LeaderEntry[]): LeaderEntry[] {
  return [...entries].sort((a, b) => visibilityOf(b) - visibilityOf(a) || byName(a, b))
}

const round1 = (n: number): number => Math.round(n * 10) / 10

function facts(e: LeaderEntry): string {
  if (e.named === undefined || !e.of) return `AI visibility ${round1(e.value)}%`
  return `named in ${e.named} of ${e.of} tracked responses (${round1(e.value)}%)`
}

function nameList(entries: LeaderEntry[]): string {
  return entries.map(e => e.name).join(', ')
}

/** Everyone with the same visibility as `edge`: the neighbours a brand is compared against. */
function neighbours(all: LeaderEntry[], edge: LeaderEntry | undefined): LeaderEntry[] {
  return edge ? all.filter(o => visibilityOf(o) === visibilityOf(edge)) : []
}

function reason(e: LeaderEntry, rank: number, all: LeaderEntry[]): string {
  const same = all.filter(o => o !== e && visibilityOf(o) === visibilityOf(e))
  if (same.length > 0) {
    return `Tied at #${rank} with ${nameList(same)}: ${facts(e)}, listed alphabetically.`
  }
  const ahead = neighbours(all, all.filter(o => visibilityOf(o) > visibilityOf(e)).at(-1))
  if (ahead[0]) {
    return `#${rank}: ${facts(e)}, ${round1(ahead[0].value - e.value)} points behind ${nameList(ahead)}.`
  }
  const behind = neighbours(
    all,
    all.find(o => visibilityOf(o) < visibilityOf(e)),
  )
  if (behind[0]) {
    return `#${rank}: ${facts(e)}, ${round1(e.value - behind[0].value)} points ahead of ${nameList(behind)}.`
  }
  return `#${rank}: ${facts(e)}.`
}

/**
 * Ranks the brands by AI visibility alone. Share of voice is derived from the same numbers
 * and never changes the order. Each row carries the reason for its place, with the counts
 * behind it, so the ranking can be explained and checked.
 */
export function rankLeaders(entries: LeaderEntry[]): RankedLeader[] {
  const all = ordered(entries)
  let rank = 0
  return all.map((entry, i) => {
    const prior = all[i - 1]
    if (!prior || visibilityOf(prior) !== visibilityOf(entry)) rank = i + 1
    return { entry, rank, why: reason(entry, rank, all) }
  })
}

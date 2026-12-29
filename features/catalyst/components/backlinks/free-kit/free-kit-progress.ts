import type { KitSite } from '@/features/catalyst/components/backlinks/free-kit/free-kit-data'

/** Ticks are saved as `<siteId>:<stepIndex>`, one string per ticked step. */
export type KitTicks = ReadonlySet<string>

export function tickKey(siteId: string, step: number): string {
  return `${siteId}:${String(step)}`
}

/** How many of a profile's steps are ticked. */
export function doneCount(site: KitSite, ticks: KitTicks): number {
  return site.steps.filter((_, i) => ticks.has(tickKey(site.id, i))).length
}

export function isSiteDone(site: KitSite, ticks: KitTicks): boolean {
  return doneCount(site, ticks) === site.steps.length
}

/** Profiles with every step ticked, and the share of all steps ticked (0-100). */
export function kitProgress(
  sites: KitSite[],
  ticks: KitTicks,
): { sitesDone: number; percent: number } {
  const total = sites.reduce((sum, site) => sum + site.steps.length, 0)
  const done = sites.reduce((sum, site) => sum + doneCount(site, ticks), 0)
  return {
    sitesDone: sites.filter(site => isSiteDone(site, ticks)).length,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

/** Parses saved ticks, ignoring anything that is not a list of strings. */
export function parseTicks(raw: string | null): Set<string> {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return new Set(
      Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [],
    )
  } catch {
    return new Set()
  }
}

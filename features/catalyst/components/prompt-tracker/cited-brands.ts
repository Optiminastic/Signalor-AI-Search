import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

export const MAX_SHOWN_BRANDS = 4

export interface CitedBrand {
  domain: string
  isBrand: boolean
  /** How many engine answers cited it. */
  count: number
}

export interface CitedBrands {
  shown: CitedBrand[]
  /** Brands cited beyond the ones shown. */
  more: number
}

/**
 * The brands engines cited for a prompt: your own domain and the competitors,
 * never the other sources. One entry per domain, your brand first, then the
 * most-cited competitors.
 */
export function citedBrands(results: Pick<PromptEngineResult, 'citations'>[]): CitedBrands {
  const byDomain = new Map<string, CitedBrand>()
  for (const { citations } of results) {
    for (const c of citations) {
      if (!c.isBrand && !c.isCompetitor) continue
      const known = byDomain.get(c.domain)
      if (known) known.count += 1
      else byDomain.set(c.domain, { domain: c.domain, isBrand: c.isBrand, count: 1 })
    }
  }
  const all = [...byDomain.values()].sort(
    (a, b) => Number(b.isBrand) - Number(a.isBrand) || b.count - a.count,
  )
  return { shown: all.slice(0, MAX_SHOWN_BRANDS), more: Math.max(0, all.length - MAX_SHOWN_BRANDS) }
}

import { ENGINE_ORDER } from '@/features/catalyst/prompt-trend'
import type { CitedSite } from '@/lib/api/cited-sites'

/** Height of the line area; x runs 0-100 across the diagram. */
export const LINE_HEIGHT = 74

export interface Point {
  key: string
  x: number
}

export interface EngineMapLayout {
  engines: Point[]
  sites: Point[]
  /** Where "You" stands; undefined when AI already cited the brand's own site. */
  you?: number
  /** One SVG path for each engine that cited a site. */
  lines: string[]
}

function spread(keys: readonly string[], from: number, to: number): Point[] {
  const step = (to - from) / keys.length
  return keys.map((key, i) => ({ key, x: from + step * (i + 0.5) }))
}

function curve(from: number, to: number): string {
  const middle = LINE_HEIGHT / 2
  return `M${from} 0C${from} ${middle} ${to} ${middle} ${to} ${LINE_HEIGHT}`
}

/** Engines on top, the sites they cited below, and a line for each real citation. */
export function engineMap(sites: CitedSite[], showYou: boolean): EngineMapLayout {
  const engines = spread(ENGINE_ORDER, 16, 84)
  const slots = spread([...sites.map(s => s.domain), ...(showYou ? ['you'] : [])], 0, 100)
  const placed = slots.slice(0, sites.length)
  const lines = placed.flatMap((site, i) =>
    engines.filter(e => sites[i].engines.includes(e.key)).map(e => curve(e.x, site.x)),
  )
  return { engines, sites: placed, you: showYou ? slots[slots.length - 1].x : undefined, lines }
}

/** "trustpilot.com" -> "trustpilot", "bbc.co.uk" -> "bbc". */
export function shortName(domain: string): string {
  return domain.replace(/(\.(co|com|org|net|gov|ac))?\.[a-z]+$/i, '') || domain
}

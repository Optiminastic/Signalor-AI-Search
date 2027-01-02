// Places the brands on the positioning map: citations across, AI visibility up.

import { BRAND_COLORS, OTHER_COLOR } from '@/features/catalyst/prompt-trend'
import type { CompetitorCompare } from '@/lib/api/competitor-analysis'

export const MAP = { left: 56, right: 16, top: 12, bottom: 44, height: 268 } as const
const LABEL_GAP = 15
const CHAR_WIDTH = 6.6

export interface Bubble {
  name: string
  color: string
  x: number
  y: number
  r: number
  label: { x: number; y: number; end: boolean }
  title: string
}

const STEPS = [10, 20, 40, 60, 80, 100]

/** The first round number that holds the biggest share, so small shares still spread out. */
export function mapMax(shares: number[]): number {
  const top = Math.max(0, ...shares)
  return STEPS.find(s => s >= top * 1.1) ?? 100
}

/** Red for you, blue for the competitor on this page; the others keep the next colours in order. */
function colorsOf({ brands, rival }: CompetitorCompare): Map<number | null, string> {
  const others = brands.filter(b => b.id !== null && b.id !== rival.id)
  const ids = [null, rival.id, ...others.map(b => b.id)]
  return new Map(ids.map((id, i) => [id, BRAND_COLORS[i] ?? OTHER_COLOR]))
}

/** Moves labels up until none covers another. */
function settle(bubbles: Bubble[]): Bubble[] {
  const placed: { from: number; to: number; y: number }[] = []
  return [...bubbles]
    .sort((a, b) => b.y - a.y)
    .map(bubble => {
      const width = bubble.name.length * CHAR_WIDTH
      const from = bubble.label.end ? bubble.label.x - width : bubble.label.x
      let y = bubble.label.y
      const clash = (): boolean =>
        placed.some(p => p.from < from + width && from < p.to && Math.abs(p.y - y) < LABEL_GAP)
      while (clash() && y > MAP.top) y -= LABEL_GAP
      placed.push({ from, to: from + width, y })
      return { ...bubble, label: { ...bubble.label, y } }
    })
}

export function bubbles(data: CompetitorCompare, width: number, max: number): Bubble[] {
  const w = width - MAP.left - MAP.right
  const h = MAP.height - MAP.top - MAP.bottom
  const colors = colorsOf(data)
  const placed = data.brands.map((brand): Bubble => {
    const share = brand.citation_share ?? 0
    const visibility = brand.visibility ?? 0
    const r = 5 + Math.sqrt(brand.share_of_voice ?? 0) * 2
    const x = MAP.left + (share / max) * w
    const y = MAP.top + (1 - visibility / 100) * h
    const end = x + r + 6 + brand.name.length * CHAR_WIDTH > width
    return {
      name: brand.name,
      color: colors.get(brand.id) ?? OTHER_COLOR,
      x,
      y,
      r,
      label: { x: end ? x - r - 5 : x + r + 5, y: y + 4, end },
      title: `${brand.name}: named in ${Math.round(visibility)}% of responses, ${Math.round(share)}% of brand citations, ${Math.round(brand.share_of_voice ?? 0)}% share of voice`,
    }
  })
  // Biggest first, so a small bubble is never hidden under a bigger one.
  return settle(placed).sort((a, b) => b.r - a.r)
}

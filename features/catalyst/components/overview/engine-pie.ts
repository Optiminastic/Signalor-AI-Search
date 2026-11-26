/**
 * Geometry for the Overview's editorial engine pie: wedges sized by share and
 * reaching further out the stronger the engine, with labels around the pie.
 * Angles are radians clockwise from 12 o'clock. Pure: no React.
 */
import { spreadLabels } from '@/features/catalyst/components/overview/line-labels'

/** The weakest engine's wedge still reaches this share of the full radius. */
const MIN_REACH = 0.55
/** How far the strongest wedge is pulled out from the centre, px. */
export const EXPLODE = 6
/** Leader lines run this far past the pie before turning towards the label. */
const ELBOW = 14
/** Labels sit this far beyond the elbow. */
const LABEL_GAP = 10
/** Room one label needs vertically (big number + caption). */
export const LABEL_HEIGHT = 42

export interface Wedge {
  start: number
  end: number
  mid: number
  /** Outer radius of this wedge. */
  radius: number
  /** Pulled out from the centre (the strongest engine). */
  exploded: boolean
}

export interface Point {
  x: number
  y: number
}

export function polar(center: Point, radius: number, angle: number): Point {
  return { x: center.x + radius * Math.sin(angle), y: center.y - radius * Math.cos(angle) }
}

/** One wedge per value: angle by share of the total, reach by value against the largest. */
export function pieWedges(values: number[], fullRadius: number): Wedge[] {
  const total = values.reduce((sum, v) => sum + v, 0)
  const top = Math.max(0, ...values)
  const strongest = values.indexOf(top)
  let start = 0
  return values.map((v, i) => {
    const sweep = total > 0 ? (v / total) * 2 * Math.PI : (2 * Math.PI) / values.length
    const reach = top > 0 ? MIN_REACH + (1 - MIN_REACH) * (v / top) : 1
    const wedge = {
      start,
      end: start + sweep,
      mid: start + sweep / 2,
      radius: fullRadius * reach,
      exploded: i === strongest && values.length > 1,
    }
    start += sweep
    return wedge
  })
}

/** The SVG path of a wedge (a full disc when it covers the whole circle). */
export function wedgePath(center: Point, wedge: Wedge): string {
  const shift = wedge.exploded ? polar({ x: 0, y: 0 }, EXPLODE, wedge.mid) : { x: 0, y: 0 }
  const c = { x: center.x + shift.x, y: center.y + shift.y }
  const r = wedge.radius
  if (wedge.end - wedge.start >= 2 * Math.PI - 1e-6) {
    return `M${c.x - r},${c.y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`
  }
  const a = polar(c, r, wedge.start)
  const b = polar(c, r, wedge.end)
  const large = wedge.end - wedge.start > Math.PI ? 1 : 0
  return `M${c.x},${c.y} L${a.x},${a.y} A${r},${r} 0 ${large} 1 ${b.x},${b.y} Z`
}

export interface LabelSpot {
  side: 'left' | 'right'
  /** Where the label's block starts (its left edge on the right side, right edge on the left). */
  x: number
  /** Vertical centre of the label. */
  y: number
  /** The leader line: wedge edge, then the elbow, then across to the label. */
  line: [Point, Point, Point]
}

interface LabelOptions {
  center: Point
  /** The pie's full radius (labels go outside it). */
  fullRadius: number
  /** Vertical room for labels. */
  height: number
}

/** A label spot per wedge: on the wedge's side of the pie, spread so none overlap. */
export function labelSpots(
  wedges: Wedge[],
  { center, fullRadius, height }: LabelOptions,
): LabelSpot[] {
  const sides = wedges.map(w => (Math.sin(w.mid) >= 0 ? 'right' : 'left'))
  const elbows = wedges.map(w => polar(center, fullRadius + ELBOW, w.mid))
  const ys = new Array<number>(wedges.length)
  for (const side of ['left', 'right'] as const) {
    const members = wedges.flatMap((_, i) => (sides[i] === side ? [i] : []))
    const spread = spreadLabels(
      members.map(i => elbows[i]?.y ?? center.y),
      LABEL_HEIGHT,
      { top: LABEL_HEIGHT / 2, bottom: height - LABEL_HEIGHT / 2 },
    )
    members.forEach((i, k) => {
      ys[i] = spread[k] ?? center.y
    })
  }
  return wedges.map((w, i) => {
    const side = sides[i] === 'right' ? 'right' : 'left'
    const y = ys[i] ?? center.y
    const edge = polar(center, w.radius + (w.exploded ? EXPLODE : 0), w.mid)
    const elbow = { x: elbows[i]?.x ?? center.x, y }
    const reachX = center.x + (side === 'right' ? 1 : -1) * (fullRadius + ELBOW + LABEL_GAP)
    const x =
      side === 'right'
        ? Math.max(reachX, elbow.x + LABEL_GAP)
        : Math.min(reachX, elbow.x - LABEL_GAP)
    return { side, x, y, line: [edge, elbow, { x, y }] }
  })
}

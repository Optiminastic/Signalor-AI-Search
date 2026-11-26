/**
 * Layout for the domain analysis bubbles: the biggest category in the middle, the
 * rest overlapping its edge, all scaled to fit the box. Area follows the value.
 * Pure: no React.
 */

export interface Bubble {
  /** Centre, px from the box's top-left. */
  x: number
  y: number
  r: number
}

/** Where the 2nd, 3rd... bubbles sit around the biggest (radians, clockwise from 12 o'clock). */
const ANGLES = [225, 140, 305, 70, 15].map(d => (d * Math.PI) / 180)
/** How far a bubble's centre sits from the biggest one's edge, as a share of its own radius. */
const OVERLAP = 0.25
const PADDING = 6

/** Bubbles for `values` (biggest first), area proportional to value, fitted inside width × height. */
export function packBubbles(values: number[], width: number, height: number): Bubble[] {
  if (values.length === 0) return []
  const top = Math.max(...values, 1)
  const raw = values.map(v => Math.sqrt(Math.max(v, 0) / top))
  const first = raw[0] ?? 1
  const placed = raw.map((r, i) => {
    if (i === 0) return { x: 0, y: 0, r }
    const angle = ANGLES[(i - 1) % ANGLES.length] ?? 0
    const distance = first + r * OVERLAP
    return { x: distance * Math.sin(angle), y: -distance * Math.cos(angle), r }
  })
  return fit(placed, width, height)
}

/** Scale and centre the bubbles so they fill the box without crossing its edges. */
function fit(bubbles: Bubble[], width: number, height: number): Bubble[] {
  const minX = Math.min(...bubbles.map(b => b.x - b.r))
  const maxX = Math.max(...bubbles.map(b => b.x + b.r))
  const minY = Math.min(...bubbles.map(b => b.y - b.r))
  const maxY = Math.max(...bubbles.map(b => b.y + b.r))
  const scale = Math.min(
    (width - 2 * PADDING) / (maxX - minX),
    (height - 2 * PADDING) / (maxY - minY),
  )
  const offsetX = (width - (maxX - minX) * scale) / 2 - minX * scale
  const offsetY = (height - (maxY - minY) * scale) / 2 - minY * scale
  return bubbles.map(b => ({ x: b.x * scale + offsetX, y: b.y * scale + offsetY, r: b.r * scale }))
}

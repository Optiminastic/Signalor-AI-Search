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

/** A name tag's box, px from the bubbles' top-left corner. */
export interface TagBox {
  x: number
  y: number
  w: number
  h: number
}

/** Space kept between two tags that had to be pulled apart. */
const TAG_GAP = 4

interface Bounds {
  width: number
  height: number
}

const clampBox = (t: TagBox, { width, height }: Bounds): TagBox => ({
  ...t,
  x: Math.max(0, Math.min(t.x, width - t.w)),
  y: Math.max(0, Math.min(t.y, height - t.h)),
})

const touches = (a: TagBox, b: TagBox): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/**
 * Where `tag` fits among `placed`: pushed below the tag it hits, or, once there is no room below,
 * up past each one it hits. Never turns around, so it can't bounce between two tags.
 */
function settle(tag: TagBox, placed: TagBox[], bounds: Bounds): TagBox {
  let box = clampBox(tag, bounds)
  let goingUp = false
  for (let attempt = 0; attempt <= placed.length * 2; attempt++) {
    const hit = placed.find(p => touches(box, p))
    if (!hit) return box
    const below = hit.y + hit.h + TAG_GAP
    if (!goingUp && below + box.h <= bounds.height) {
      box = { ...box, y: below }
      continue
    }
    goingUp = true
    const above = hit.y - box.h - TAG_GAP
    if (above < 0) return { ...box, y: 0 } // no room at all: keep it in the box
    box = { ...box, y: above }
  }
  return box
}

/**
 * Keeps name tags from sitting on top of each other (and inside the box). Tags are settled top to
 * bottom; each moves just far enough to clear the ones already placed. Returns them in input order.
 */
export function separateTags(tags: TagBox[], width: number, height: number): TagBox[] {
  const order = tags.map((_, i) => i).sort((a, b) => (tags[a]?.y ?? 0) - (tags[b]?.y ?? 0))
  const placed: TagBox[] = []
  const result: TagBox[] = new Array(tags.length)
  for (const i of order) {
    const box = settle(tags[i] as TagBox, placed, { width, height })
    placed.push(box)
    result[i] = box
  }
  return result
}

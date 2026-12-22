import {
  packBubbles,
  separateTags,
  type Bubble,
  type TagBox,
} from '@/features/catalyst/components/overview/bubble-pack'
import { DOMAIN_CATEGORIES, type CategoryRow } from '@/features/catalyst/domain-categories'

/** Bubbles drawn; the list beside them carries every category. */
const BUBBLES = 5
const WIDTH = 300
const HEIGHT = 250
const MIN_FONT = 11
const MAX_FONT = 34
/** A name tag is a dot, the label and padding; sized from the label so tags can be kept apart. */
const TAG_HEIGHT = 22
const TAG_BASE_WIDTH = 26
const TAG_CHAR_WIDTH = 5.8
/** Where a tag starts on its bubble, as a share of the radius up and left of the centre. */
const TAG_ANCHOR = 0.85

/** The box a category's name tag would take if it sat on its own bubble. */
function tagAnchor(label: string, bubble: Bubble): TagBox {
  return {
    x: bubble.x - bubble.r * TAG_ANCHOR,
    y: bubble.y - bubble.r * TAG_ANCHOR,
    w: TAG_BASE_WIDTH + label.length * TAG_CHAR_WIDTH,
    h: TAG_HEIGHT,
  }
}

/** One category: its bubble with the citations inside, and a name tag on its edge. */
function BubbleItem({
  row,
  bubble,
  tag,
}: {
  row: CategoryRow
  bubble: Bubble
  tag: TagBox
}): JSX.Element {
  const { label, color, ink } = DOMAIN_CATEGORIES[row.category]
  return (
    <div>
      <span
        className="absolute grid place-items-center rounded-full font-semibold tabular-nums ring-2 ring-[var(--cat-card)]"
        style={{
          left: bubble.x - bubble.r,
          top: bubble.y - bubble.r,
          width: bubble.r * 2,
          height: bubble.r * 2,
          background: color,
          color: ink,
          fontSize: Math.max(MIN_FONT, Math.min(MAX_FONT, bubble.r * 0.45)),
        }}
      >
        {row.citations}
      </span>
      <span
        className="absolute z-10 inline-flex items-center gap-1 rounded-md bg-[var(--cat-card)] px-1.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap text-[var(--cat-ink-2)] shadow-[0_1px_4px_rgba(0,0,0,0.12)]"
        style={{ left: tag.x, top: tag.y }}
      >
        <span className="size-1.5 rounded-full" style={{ background: color }} />
        {label}
      </span>
    </div>
  )
}

/** Overlapping bubbles, one per top category: area = citations, fill = the category colour. */
export function CategoryBubbles({ rows }: { rows: CategoryRow[] }): JSX.Element {
  const shown = rows.slice(0, BUBBLES)
  const bubbles = packBubbles(
    shown.map(r => r.citations),
    WIDTH,
    HEIGHT,
  )
  // Tags are placed together so two neighbouring categories never write over each other.
  const tags = separateTags(
    shown.map((row, i) => tagAnchor(DOMAIN_CATEGORIES[row.category].label, bubbles[i] as Bubble)),
    WIDTH,
    HEIGHT,
  )
  return (
    <div className="relative mx-auto shrink-0" style={{ width: WIDTH, height: HEIGHT }} aria-hidden>
      {shown.map((row, i) => {
        const b = bubbles[i]
        const tag = tags[i]
        if (!b || !tag) return null
        return <BubbleItem key={row.category} row={row} bubble={b} tag={tag} />
      })}
    </div>
  )
}

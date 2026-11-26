import { packBubbles, type Bubble } from '@/features/catalyst/components/overview/bubble-pack'
import { DOMAIN_CATEGORIES, type CategoryRow } from '@/features/catalyst/domain-categories'

/** Bubbles drawn; the list beside them carries every category. */
const BUBBLES = 5
const WIDTH = 300
const HEIGHT = 250
const MIN_FONT = 11
const MAX_FONT = 34

/** Dark text on light fills (amber, lime...), white on the rest. */
export function inkOn(hex: string): string {
  const n = Number.parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62 ? '#18181b' : '#ffffff'
}

/** One category: its bubble with the citations inside, and a name tag on its edge. */
function BubbleItem({ row, bubble }: { row: CategoryRow; bubble: Bubble }): JSX.Element {
  const { label, color } = DOMAIN_CATEGORIES[row.category]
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
          color: inkOn(color),
          fontSize: Math.max(MIN_FONT, Math.min(MAX_FONT, bubble.r * 0.45)),
        }}
      >
        {row.citations}
      </span>
      <span
        className="absolute z-10 inline-flex items-center gap-1 rounded-md bg-[var(--cat-card)] px-1.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap text-[var(--cat-ink-2)] shadow-[0_1px_4px_rgba(0,0,0,0.12)]"
        style={{
          left: Math.max(0, bubble.x - bubble.r * 0.85),
          top: Math.max(0, bubble.y - bubble.r * 0.85),
        }}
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
  return (
    <div className="relative mx-auto shrink-0" style={{ width: WIDTH, height: HEIGHT }} aria-hidden>
      {shown.map((row, i) => {
        const b = bubbles[i]
        if (!b) return null
        return <BubbleItem key={row.category} row={row} bubble={b} />
      })}
    </div>
  )
}

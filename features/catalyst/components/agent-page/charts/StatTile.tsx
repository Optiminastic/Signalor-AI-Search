import type { LucideIcon } from 'lucide-react'

import { Sparkline } from '@/features/catalyst/components/visibility/Sparkline'

interface StatTileProps {
  label: string
  value: string
  /** A few words under the figure. */
  note: string
  icon: LucideIcon
  /** The tile's data colour: its icon, its tint and its sparkline. */
  color: string
  /** Recent values, oldest first; no line is drawn for fewer than two. */
  trend?: number[]
  onOpen?: () => void
}

const TILE = 'flex min-w-0 flex-col rounded-md border p-3 text-left'
const TILE_LINK =
  'transition-[filter] hover:brightness-[0.97] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'
/** Shares of the tile's colour: behind the icon, across the tile, and on its border. */
const TINT = 18
/** How much of the tile's colour the note's text keeps; the rest is ink, so it stays readable. */
const INK = 55
const WASH = 4
const EDGE = 22

function mix(color: string, share: number, base: string): string {
  return `color-mix(in srgb, ${color} ${String(share)}%, ${base})`
}

/** A flat wash of the tile's colour over the card, so each figure reads as its own thing. */
function wash(color: string): { background: string; borderColor: string } {
  return {
    background: mix(color, WASH, 'var(--cat-card)'),
    borderColor: mix(color, EDGE, 'var(--cat-border)'),
  }
}

function Body(props: StatTileProps): JSX.Element {
  const { label, value, note, icon: Icon, color, trend = [] } = props
  return (
    <>
      <span className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-md"
          style={{
            background: `color-mix(in srgb, ${color} ${String(TINT)}%, transparent)`,
            color,
          }}
        >
          <Icon size={15} strokeWidth={2} />
        </span>
        <span className="truncate text-[13px] font-medium text-[var(--cat-ink-2)]">{label}</span>
      </span>
      <span className="mt-2.5 text-[26px] leading-none font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {value}
      </span>
      <span
        className="mt-1.5 max-w-full self-start truncate rounded-sm px-1.5 py-0.5 text-[11px] font-medium"
        style={{
          background: mix(color, TINT, 'transparent'),
          color: mix(color, INK, 'var(--cat-ink)'),
        }}
      >
        {note}
      </span>
      {trend.length > 1 && <Sparkline points={trend} color={color} className="mt-2 h-8" />}
    </>
  )
}

/** One headline figure with its own colour; a button when it opens the tab behind the figure. */
export function StatTile(props: StatTileProps): JSX.Element {
  if (!props.onOpen) {
    return (
      <div className={TILE} style={wash(props.color)}>
        <Body {...props} />
      </div>
    )
  }
  return (
    <button
      type="button"
      onClick={props.onOpen}
      className={`${TILE} ${TILE_LINK}`}
      style={wash(props.color)}
    >
      <Body {...props} />
    </button>
  )
}

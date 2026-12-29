import type { LucideIcon } from 'lucide-react'

import { Sparkline } from '@/features/catalyst/components/visibility/Sparkline'

interface StatTileProps {
  label: string
  value: string
  /** A few words under the figure. */
  note: string
  icon: LucideIcon
  /** The tile's data colour: its accent bar and its trend line. */
  color: string
  /** Recent values, oldest first; no line is drawn for fewer than two. */
  trend?: number[]
  onOpen?: () => void
}

const TILE =
  'flex min-w-0 flex-col rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] p-3 text-left'
const TILE_LINK =
  'transition-colors hover:border-[var(--cat-ink-3)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

/**
 * The dashboard's KPI look: a small bar in the figure's colour beside a quiet label,
 * the figure in bold ink, a plain note under it. Colour marks which figure this is
 * (and its trend line); it never fills the card.
 */
function Body(props: StatTileProps): JSX.Element {
  const { label, value, note, icon: Icon, color, trend = [] } = props
  return (
    <>
      <span className="flex items-center gap-2">
        <span
          aria-hidden
          className="h-3 w-[3px] shrink-0 rounded-sm"
          style={{ background: color }}
        />
        <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--cat-ink-2)]">{label}</span>
        <Icon
          size={14}
          strokeWidth={1.7}
          aria-hidden="true"
          className="shrink-0 text-[var(--cat-ink-3)]"
        />
      </span>
      <span className="mt-2.5 text-[26px] leading-none font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {value}
      </span>
      <span className="mt-1.5 truncate text-[11.5px] text-[var(--cat-ink-3)]">{note}</span>
      {trend.length > 1 && <Sparkline points={trend} color={color} className="mt-2 h-8" />}
    </>
  )
}

/** One headline figure with its own colour; a button when it opens the tab behind the figure. */
export function StatTile(props: StatTileProps): JSX.Element {
  if (!props.onOpen) {
    return (
      <div className={TILE}>
        <Body {...props} />
      </div>
    )
  }
  return (
    <button type="button" onClick={props.onOpen} className={`${TILE} ${TILE_LINK}`}>
      <Body {...props} />
    </button>
  )
}

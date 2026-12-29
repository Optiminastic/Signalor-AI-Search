import { useMemo } from 'react'

import { COLUMN_LABEL } from '@/features/catalyst/components/agent-page/brain/brain-look'
import {
  layoutBrain,
  NODE_HEIGHT,
  NODE_WIDTH,
  type BrainLayout,
  type Position,
} from '@/features/catalyst/components/agent-page/brain/brain-model'
import { BrainNodeCard } from '@/features/catalyst/components/agent-page/brain/BrainNodeCard'
import { BRAND } from '@/features/catalyst/constants'
import type { AgentBrain, BrainEdge } from '@/lib/api/agent-mode-brain'

interface BrainMapProps {
  brain: AgentBrain
  /** Items at full strength; null when nothing narrows the view. */
  emphasis: Set<string> | null
  selected: string | null
  onSelect: (id: string | null) => void
  /** Space kept free on the right, so an item can be scrolled out from under the detail pane. */
  roomRight?: number
}

const PADDING = 16
/** How far a link bows out before it turns towards its target. */
const BEND = 44
type Strength = 'faint' | 'full' | 'dimmed'
const STROKE: Record<Strength, { stroke: string; opacity: number; width: number }> = {
  faint: { stroke: 'var(--cat-ink-3)', opacity: 0.28, width: 1 },
  full: { stroke: BRAND, opacity: 0.9, width: 1.5 },
  dimmed: { stroke: 'var(--cat-ink-3)', opacity: 0.06, width: 1 },
}

/** A curve between two items: out of the side that faces the target, into the side that faces back. */
function linkPath(from: Position, to: Position): string {
  const forward = from.x <= to.x
  const sameColumn = from.x === to.x
  const startX = forward ? from.x + NODE_WIDTH : from.x
  const endX = forward && !sameColumn ? to.x : to.x + NODE_WIDTH
  const startY = from.y + NODE_HEIGHT / 2
  const endY = to.y + NODE_HEIGHT / 2
  const out = forward ? BEND : -BEND
  const back = sameColumn ? BEND : -out
  return `M ${startX} ${startY} C ${startX + out} ${startY}, ${endX + back} ${endY}, ${endX} ${endY}`
}

interface LinkProps {
  edge: BrainEdge
  layout: BrainLayout
  strength: Strength
}

function Link({ edge, layout, strength }: LinkProps): JSX.Element | null {
  const from = layout.positions.get(edge.from)
  const to = layout.positions.get(edge.to)
  if (!from || !to) return null
  const look = STROKE[strength]
  return (
    <path
      d={linkPath(from, to)}
      fill="none"
      stroke={look.stroke}
      strokeOpacity={look.opacity}
      strokeWidth={look.width}
    />
  )
}

function strengthOf(edge: BrainEdge, { emphasis, selected }: BrainMapProps): Strength {
  if (selected) return edge.from === selected || edge.to === selected ? 'full' : 'dimmed'
  if (emphasis === null) return 'faint'
  return emphasis.has(edge.from) && emphasis.has(edge.to) ? 'faint' : 'dimmed'
}

/** Every link, drawn under the items. */
function Links(props: BrainMapProps & { layout: BrainLayout }): JSX.Element {
  const { brain, layout } = props
  return (
    <svg
      aria-hidden="true"
      width={layout.width}
      height={layout.height}
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {brain.edges.map(edge => (
        <Link
          key={`${edge.from}>${edge.to}>${edge.kind}`}
          edge={edge}
          layout={layout}
          strength={strengthOf(edge, props)}
        />
      ))}
    </svg>
  )
}

function ColumnHeadings({ layout }: { layout: BrainLayout }): JSX.Element {
  return (
    <>
      {layout.columns.map(column => (
        <p
          key={column.kind}
          style={{ left: column.x, width: NODE_WIDTH }}
          className="absolute top-0 flex items-baseline justify-between gap-2 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase"
        >
          <span className="truncate">{COLUMN_LABEL[column.kind]}</span>
          <span className="tabular-nums">{column.count}</span>
        </p>
      ))}
    </>
  )
}

/**
 * The brain as a map, left to right: what the Agent runs, what it can do, what it
 * knows about the brand, what it can read, and the tools behind it. A click on an item picks
 * it; a click on the empty map lets it go.
 */
export function BrainMap(props: BrainMapProps): JSX.Element {
  const { brain, emphasis, selected, onSelect, roomRight = 0 } = props
  const layout = useMemo(() => layoutBrain(brain), [brain])
  return (
    <div
      className="h-full overflow-auto bg-[var(--cat-content)]"
      // Keeps an item scrolled into view clear of the detail pane and the map's edge.
      style={{ scrollPadding: PADDING, scrollPaddingRight: PADDING + roomRight }}
      onClick={() => onSelect(null)}
      role="presentation"
    >
      <div
        className="relative"
        style={{
          width: layout.width,
          height: layout.height,
          margin: PADDING,
          marginRight: PADDING + roomRight,
        }}
      >
        <Links {...props} layout={layout} />
        <ColumnHeadings layout={layout} />
        {brain.nodes.map(node => (
          <BrainNodeCard
            key={node.id}
            node={node}
            position={layout.positions.get(node.id) ?? { x: 0, y: 0 }}
            selected={node.id === selected}
            dimmed={emphasis !== null && !emphasis.has(node.id)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  )
}

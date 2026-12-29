import { useEffect, useRef } from 'react'

import { FLAG_LOOK, KIND_LOOK } from '@/features/catalyst/components/agent-page/brain/brain-look'
import {
  NODE_HEIGHT,
  NODE_WIDTH,
  type Position,
} from '@/features/catalyst/components/agent-page/brain/brain-model'
import type { BrainNode } from '@/lib/api/agent-mode-brain'

interface BrainNodeCardProps {
  node: BrainNode
  position: Position
  selected: boolean
  /** Faded because a search, a filter or another selection left it out. */
  dimmed: boolean
  onSelect: (id: string) => void
}

const CARD =
  'absolute flex items-center rounded-md border border-l-[3px] bg-[var(--cat-card)] px-2.5 text-left transition-[opacity,border-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none motion-reduce:transition-none'
const CARD_IDLE = 'border-[var(--cat-border)] hover:border-[var(--cat-ink-3)]'
const CARD_ON = 'border-[var(--cat-ink-2)] shadow-[0_1px_2px_rgba(16,24,40,.08)]'

/** The second line: where the item belongs, or what is wrong with it when something is. */
function SubLine({ node }: { node: BrainNode }): JSX.Element {
  if (node.status === 'ok') {
    return (
      <span className="mt-0.5 block truncate text-[11.5px] text-[var(--cat-ink-3)]">
        {node.group || KIND_LOOK[node.kind].one}
      </span>
    )
  }
  const look = FLAG_LOOK[node.status]
  const Icon = look.icon
  return (
    <span className="mt-0.5 flex items-center gap-1 text-[11.5px] font-semibold text-[var(--cat-ink-2)]">
      <Icon size={11} strokeWidth={2} aria-hidden="true" className="shrink-0" />
      <span className="truncate">{look.label}</span>
    </span>
  )
}

function Name({ node }: { node: BrainNode }): JSX.Element {
  const look = KIND_LOOK[node.kind]
  const Icon = look.icon
  return (
    <span className="min-w-0 flex-1">
      <span className="flex items-center gap-1.5">
        <Icon
          size={13}
          strokeWidth={1.9}
          aria-hidden="true"
          className="shrink-0 text-[var(--cat-ink-3)]"
        />
        <span className="truncate text-[13px] font-semibold text-[var(--cat-ink)]">
          {node.title}
        </span>
      </span>
      <SubLine node={node} />
    </span>
  )
}

/** One item on the map: its name, where it belongs, and whether it needs the owner. */
export function BrainNodeCard(props: BrainNodeCardProps): JSX.Element {
  const { node, position, selected, dimmed, onSelect } = props
  const card = useRef<HTMLButtonElement>(null)
  // An item picked from the detail pane's links may be off screen, or under the pane.
  useEffect(() => {
    if (selected) card.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [selected])
  return (
    <button
      ref={card}
      type="button"
      onClick={event => {
        // The map behind lets go of the selection on a click, so this one stops here.
        event.stopPropagation()
        onSelect(node.id)
      }}
      aria-pressed={selected}
      style={{
        left: position.x,
        top: position.y,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        borderLeftColor: KIND_LOOK[node.kind].colour,
      }}
      className={`${CARD} ${selected ? CARD_ON : CARD_IDLE} ${dimmed ? 'opacity-30' : ''}`}
    >
      <Name node={node} />
    </button>
  )
}

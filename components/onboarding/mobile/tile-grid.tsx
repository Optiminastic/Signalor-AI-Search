import { Plus } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { Tile } from './tile'
import type { TileRow } from './tile-draft'

interface TileGridProps {
  rows: TileRow[]
  withLogo: boolean
  /** What "Add" adds, for screen readers. */
  addLabel: string
  /** False once no more fit. */
  canAdd: boolean
  onOpen: (index: number) => void
  onRemove: (index: number) => void
}

/** Two columns of tiles, with a red one at the end to add another. */
export function TileGrid(props: TileGridProps): JSX.Element {
  const { rows, withLogo, addLabel, canAdd, onOpen, onRemove } = props
  return (
    <ul className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 pt-1">
      {rows.map((row, index) => (
        <Tile
          key={`${index}-${row.name}`}
          row={row}
          withLogo={withLogo}
          onOpen={() => onOpen(index)}
          onRemove={() => onRemove(index)}
        />
      ))}
      {canAdd && (
        <li>
          <button
            type="button"
            onClick={() => onOpen(rows.length)}
            aria-label={addLabel}
            className={cn(
              'text-primary-ink flex size-full flex-col items-center justify-center gap-1.5 rounded-[20px] bg-[#fbe6e2] text-[15.5px] font-semibold',
              withLogo ? 'min-h-[148px]' : 'min-h-[108px]',
            )}
          >
            <Plus className="size-6" aria-hidden />
            Add
          </button>
        </li>
      )}
    </ul>
  )
}

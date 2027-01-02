import { useState } from 'react'

import { canAddProduct } from '../product-rows'

import { BottomSheet } from './bottom-sheet'
import { withTile, type TileDraft, type TileRow } from './tile-draft'
import { TileForm } from './tile-form'
import { TileGrid } from './tile-grid'

/** The words and look that differ between competitors and products. */
export interface TileKind {
  title: string
  withLogo: boolean
  addLabel: string
  urlLabel: string
  urlPlaceholder: string
}

const EMPTY_TILE: TileRow = { name: '', url: '' }

interface TileSheetProps {
  open: boolean
  kind: TileKind
  rows: TileRow[]
  /** Shown instead of the tiles while they are being fetched. */
  waiting?: string
  /** The most the plan allows; null or left out for no limit. */
  max?: number | null
  onChange: (rows: TileRow[]) => void
  onClose: () => void
}

/** Competitors or products as tiles. Tapping one opens it in the same panel. */
export function TileSheet(props: TileSheetProps): JSX.Element {
  const { open, kind, rows, waiting, max = null, onChange, onClose } = props
  const [draft, setDraft] = useState<TileDraft | null>(null)
  const isNew = draft !== null && draft.index >= rows.length

  const keep = (): void => {
    const kept = withTile(rows, draft)
    if (kept !== rows) onChange(kept)
    setDraft(null)
  }
  const remove = (index: number): void => {
    onChange(rows.filter((_, i) => i !== index))
    setDraft(null)
  }

  return (
    <BottomSheet
      open={open}
      title={draft ? (isNew ? kind.addLabel : rows[draft.index].name || kind.title) : kind.title}
      onBack={draft ? () => setDraft(null) : undefined}
      onSave={draft ? keep : undefined}
      canSave={Boolean(draft?.name.trim())}
      tall
      onClose={() => {
        keep()
        onClose()
      }}
    >
      {waiting && (
        <p role="status" className="py-3 text-[15px] text-neutral-600">
          {waiting}
        </p>
      )}
      {!waiting && draft && (
        <TileForm
          {...kind}
          row={draft}
          isNew={isNew}
          onChange={patch => setDraft({ ...draft, ...patch })}
          onSave={keep}
          onRemove={() => remove(draft.index)}
        />
      )}
      {!waiting && !draft && (
        <TileGrid
          rows={rows}
          withLogo={kind.withLogo}
          canAdd={canAddProduct(rows.length, max)}
          addLabel={kind.addLabel}
          onOpen={index => setDraft({ index, ...(rows[index] ?? EMPTY_TILE) })}
          onRemove={remove}
        />
      )}
    </BottomSheet>
  )
}

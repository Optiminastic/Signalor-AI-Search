/** A competitor or a product: both have a name and a page. */
export interface TileRow {
  name: string
  url: string
}

/** The tile being changed. An index past the end of the list is a new one. */
export interface TileDraft extends TileRow {
  index: number
}

/** The rows with the change made. Without a name there is nothing to keep, so they stay the same. */
export function withTile(rows: TileRow[], draft: TileDraft | null): TileRow[] {
  const name = draft?.name.trim()
  if (!draft || !name) return rows
  const next = [...rows]
  next[Math.min(draft.index, rows.length)] = { name, url: draft.url.trim() }
  return next
}

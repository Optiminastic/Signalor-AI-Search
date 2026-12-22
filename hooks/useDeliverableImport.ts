'use client'

import { useState } from 'react'

import { PlanFileError, readPlanFile } from '@/features/catalyst/plan/plan-import-file'
import {
  textToDrafts,
  type DraftResult,
  type DraftRow,
} from '@/features/catalyst/plan/plan-import-text'
import { usePlanStore } from '@/stores/usePlanStore'

export type ImportSource = 'chatgpt' | 'claude' | 'excel' | 'word'

export type DraftEdit = Partial<Pick<DraftRow, 'pillar' | 'owner'>>

export interface DeliverableImport {
  source: ImportSource
  setSource: (source: ImportSource) => void
  text: string
  setText: (text: string) => void
  /** The file being or last read. */
  fileName: string | null
  busy: boolean
  error: string | null
  draft: DraftResult | null
  readText: () => void
  readFile: (file: File) => void
  /** Change a draft row's pillar or owner (no longer a guess once picked). */
  editRow: (index: number, edit: DraftEdit) => void
  removeRow: (index: number) => void
  /** Back to the source step, keeping the pasted text. */
  back: () => void
  /** Add the draft rows to the plan; returns how many were added. */
  confirm: () => number
}

function edited(row: DraftRow, edit: DraftEdit): DraftRow {
  return {
    ...row,
    ...edit,
    pillarGuessed: edit.pillar ? false : row.pillarGuessed,
    ownerGuessed: edit.owner ? false : row.ownerGuessed,
  }
}

function useDraft(): Pick<DeliverableImport, 'draft' | 'editRow' | 'removeRow'> & {
  setDraft: (draft: DraftResult | null) => void
} {
  const [draft, setDraft] = useState<DraftResult | null>(null)
  const mapRows = (fn: (rows: DraftRow[]) => DraftRow[]): void =>
    setDraft(d => (d ? { ...d, rows: fn(d.rows) } : d))
  return {
    draft,
    setDraft,
    editRow: (index, edit) =>
      mapRows(rows => rows.map((r, i) => (i === index ? edited(r, edit) : r))),
    removeRow: index => mapRows(rows => rows.filter((_, i) => i !== index)),
  }
}

/** The Import tab of Add Deliverable: pick a source, read it, review the drafts, add them. */
export function useDeliverableImport(onAdded: () => void): DeliverableImport {
  // Select the list itself: mapping inside the selector makes a new array each render.
  const deliverables = usePlanStore(s => s.deliverables)
  const titles = deliverables.map(d => d.title)
  const addMany = usePlanStore(s => s.addMany)
  const [source, setSourceState] = useState<ImportSource>('chatgpt')
  const [text, setText] = useState('')
  const [fileName, setFileName] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { draft, setDraft, editRow, removeRow } = useDraft()
  const show = (result: DraftResult): void => {
    setError(
      result.rows.length === 0 ? 'No deliverables found. Try a table or a bulleted list.' : null,
    )
    setDraft(result.rows.length === 0 ? null : result)
  }
  const readFile = (file: File): void => {
    setFileName(file.name)
    setBusy(true)
    readPlanFile(file, titles)
      .then(show)
      .catch((e: unknown) =>
        setError(e instanceof PlanFileError ? e.message : "Couldn't read that file."),
      )
      .finally(() => setBusy(false))
  }
  return {
    source,
    setSource: next => {
      setSourceState(next)
      setError(null)
      setDraft(null)
    },
    text,
    setText,
    fileName,
    busy,
    error,
    draft,
    readText: () => show(textToDrafts(text, titles)),
    readFile,
    editRow,
    removeRow,
    back: () => setDraft(null),
    confirm: () => {
      const rows = draft?.rows ?? []
      addMany(
        rows.map(({ title, pillar, owner, sharedAt }) => ({ title, pillar, owner, sharedAt })),
      )
      onAdded()
      return rows.length
    },
  }
}

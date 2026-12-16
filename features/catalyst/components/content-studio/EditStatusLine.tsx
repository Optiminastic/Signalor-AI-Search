'use client'

import { studioErrorMessage } from '@/hooks/useContentStudio'
import { useCheckEdit, useUndoEdit } from '@/hooks/usePageEnhancer'
import type { PageEdit } from '@/lib/api/page-enhancer'
import { Loader2 } from '@/lib/icons'

import { EDIT_STATUS, liveNote } from './edit-labels'

interface EditStatusLineProps {
  slug: string
  edit: PageEdit
}

const ACTION =
  'cursor-pointer text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)] disabled:opacity-50'

function Actions({ slug, edit }: EditStatusLineProps): JSX.Element | null {
  const undo = useUndoEdit(slug)
  const check = useCheckEdit(slug)
  const busy = undo.isPending || check.isPending
  const canCheck = edit.status === 'applied' || edit.status === 'unknown'
  if (!canCheck) return null
  const error = undo.error ?? check.error
  return (
    <span className="inline-flex items-center gap-3">
      {edit.status === 'applied' ? (
        <button
          type="button"
          disabled={busy}
          className={ACTION}
          onClick={() => undo.mutate(edit.id)}
        >
          Undo
        </button>
      ) : null}
      <button
        type="button"
        disabled={busy}
        className={ACTION}
        onClick={() => check.mutate(edit.id)}
      >
        {check.isPending ? <Loader2 size={12} className="animate-spin" /> : 'Check page'}
      </button>
      {error ? (
        <span className="text-[12px] text-[#e04a3d]">{studioErrorMessage(error)}</span>
      ) : null}
    </span>
  )
}

/** Where the latest edit stands, with undo and a live-page check. */
export function EditStatusLine({ slug, edit }: EditStatusLineProps): JSX.Element {
  const status = EDIT_STATUS[edit.status]
  const note = liveNote(edit)
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-medium ${status.cls}`}>
        {status.label}
      </span>
      {note ? <span className="text-[12px] text-[var(--cat-ink-3)]">{note}</span> : null}
      {edit.error ? <span className="text-[12px] text-[#e04a3d]">{edit.error}</span> : null}
      <Actions slug={slug} edit={edit} />
    </div>
  )
}

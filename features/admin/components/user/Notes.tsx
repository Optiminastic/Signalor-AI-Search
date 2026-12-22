'use client'

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { addNoteAction, type FormState } from '@/features/admin/lib/actions'
import type { StaffNote } from '@/features/admin/lib/types'

const field = 'field'

function NoteForm({
  email,
  replaces,
  initial,
  onDone,
  submitLabel,
}: {
  email: string
  replaces: number | null
  initial?: string
  onDone?: () => void
  submitLabel: string
}): ReactNode {
  const [state, submit, pending] = useActionState<FormState, FormData>(
    addNoteAction.bind(null, email, replaces),
    { error: null },
  )
  const form = useRef<HTMLFormElement>(null)
  const id = useId()
  useEffect(() => {
    if (state.ok) {
      form.current?.reset()
      onDone?.()
    }
  }, [state, onDone])
  return (
    <form ref={form} action={submit} className="space-y-1.5">
      <label htmlFor={id} className="sr-only">
        {replaces ? 'Edit note' : 'New note'}
      </label>
      <textarea
        id={id}
        name="body"
        required
        maxLength={4000}
        rows={3}
        defaultValue={initial}
        placeholder="What happened, what was promised, what to watch for"
        className={field}
      />
      {state.error ? (
        <p role="alert" className="text-danger text-[12px]">
          {state.error}
        </p>
      ) : null}
      <div className="flex items-center justify-end gap-2">
        {onDone && replaces ? (
          <button type="button" onClick={onDone} className="btn btn-sm">
            Cancel
          </button>
        ) : null}
        <button type="submit" disabled={pending} className="btn btn-sm btn-solid">
          {pending ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

function Note({ email, note }: { email: string; note: StaffNote }): ReactNode {
  const [editing, setEditing] = useState(false)
  const when = new Date(note.created_at).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  if (editing)
    return (
      <li className="py-2.5">
        <NoteForm
          email={email}
          replaces={note.id}
          initial={note.body}
          onDone={() => setEditing(false)}
          submitLabel="Save edit"
        />
      </li>
    )
  return (
    <li className="py-2.5 text-[13px]">
      <p className="text-ink whitespace-pre-wrap">{note.body}</p>
      <div className="text-ink-3 mt-1 flex flex-wrap items-center gap-x-2 text-[12px]">
        <span>
          {note.author_email} · {when}
          {note.edited ? ' · edited' : ''}
        </span>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-ink-2 hover:text-ink underline-offset-4 hover:underline"
        >
          Edit
        </button>
      </div>
      {note.earlier_versions.length ? (
        <details className="text-ink-3 mt-1 text-[12px]">
          <summary className="cursor-pointer">
            Earlier versions ({note.earlier_versions.length})
          </summary>
          <ul className="border-line mt-1 space-y-1 border-l pl-2">
            {note.earlier_versions.map((v, i) => (
              <li key={i}>
                <span className="whitespace-pre-wrap">{v.body}</span>{' '}
                <span>({v.author_email})</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </li>
  )
}

export function StaffNotes({ email, notes }: { email: string; notes: StaffNote[] }): ReactNode {
  return (
    <div className="space-y-2">
      <NoteForm email={email} replaces={null} submitLabel="Add note" />
      {notes.length ? (
        <ul className="divide-line-soft divide-y">
          {notes.map(n => (
            <Note key={n.id} email={email} note={n} />
          ))}
        </ul>
      ) : (
        <p className="text-ink-3 text-[12px]">
          No notes yet. Notes are kept permanently; edits keep the earlier version.
        </p>
      )}
    </div>
  )
}

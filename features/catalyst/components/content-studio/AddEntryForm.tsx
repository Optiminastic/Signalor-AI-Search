'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { useCalendarActions } from '@/hooks/useContentCalendar'
import { draftErrorMessage } from '@/hooks/useContentDrafts'
import { Loader2, Plus } from '@/lib/icons'

const FIELD =
  'h-8 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2.5 text-[12px] text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]'

interface AddEntryFormProps {
  today: string
  initialDay: string
  initialPrompt?: string
  gapId?: number
  onDone: () => void
}

interface AddEntryState {
  prompt: string
  setPrompt: (v: string) => void
  day: string
  setDay: (v: string) => void
  pending: boolean
  submit: (event: FormEvent) => void
}

function useAddEntry(
  start: { day: string; prompt: string; gapId?: number },
  onDone: () => void,
): AddEntryState {
  const { add } = useCalendarActions()
  const [prompt, setPrompt] = useState(start.prompt)
  const [day, setDay] = useState(start.day)
  const submit = (event: FormEvent): void => {
    event.preventDefault()
    add.mutate(
      { prompt: prompt.trim(), scheduled_for: day, gap_id: start.gapId },
      {
        onSuccess: () => {
          toast.success('Added to the calendar')
          onDone()
        },
        onError: err => toast.error(draftErrorMessage(err, 'Could not add it to the calendar.')),
      },
    )
  }
  return { prompt, setPrompt, day, setDay, pending: add.isPending, submit }
}

function SubmitButton({ f }: { f: AddEntryState }): JSX.Element {
  return (
    <button
      type="submit"
      disabled={f.pending || !f.prompt.trim()}
      className="shadow-nav-selected inline-flex h-8 items-center gap-1.5 rounded-md bg-linear-to-b from-[#e04a3d] to-[#c53f34] px-3 text-[12px] font-medium text-white disabled:opacity-50"
    >
      {f.pending ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
      {f.pending ? 'Adding…' : 'Add to calendar'}
    </button>
  )
}

function CancelButton({ onClick }: { onClick: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center rounded-md px-2.5 text-[12px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]"
    >
      Cancel
    </button>
  )
}

/** "Add prompt": plan a page that answers a buyer's question; the agent writes it the day before. */
export function AddEntryForm({
  today,
  initialDay,
  initialPrompt = '',
  gapId,
  onDone,
}: AddEntryFormProps): JSX.Element {
  const f = useAddEntry({ day: initialDay, prompt: initialPrompt, gapId }, onDone)
  return (
    <form
      onSubmit={f.submit}
      className="flex flex-wrap items-center gap-2 border-b border-[var(--cat-border-soft)] bg-[var(--cat-canvas)]/50 px-4 py-3"
    >
      <input
        value={f.prompt}
        onChange={e => f.setPrompt(e.target.value)}
        placeholder="A question buyers ask AI, e.g. How much does screen printing cost in India?"
        aria-label="Prompt"
        maxLength={300}
        required
        autoFocus
        className={`${FIELD} min-w-[280px] flex-1`}
      />
      <input
        type="date"
        value={f.day}
        min={today}
        onChange={e => f.setDay(e.target.value)}
        aria-label="Publishing day"
        required
        className={FIELD}
      />
      <SubmitButton f={f} />
      <CancelButton onClick={onDone} />
    </form>
  )
}

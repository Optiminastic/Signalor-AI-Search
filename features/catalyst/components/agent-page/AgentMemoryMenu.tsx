'use client'

import { useState, type FormEvent } from 'react'

import { TOP_BAR_CHIP } from '@/features/catalyst/components/agent-page/top-bar-styles'
import { useAgentMemory } from '@/hooks/useAgentMemory'
import { MEMORY_MAX_CHARS, type AgentMemory } from '@/lib/api/agent-mode-memory'
import { Brain, ChevronDown, X } from '@/lib/icons'

const PANEL =
  'absolute right-0 z-50 mt-2 flex max-h-[70vh] w-[340px] max-w-[calc(100vw-2rem)] flex-col rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-content)] shadow-lg'
const SOURCE_LABEL: Record<AgentMemory['source'], string> = {
  chat: 'Saved from a chat',
  owner: 'Added by you',
  feedback: 'From your feedback',
}

interface MemoryRowProps {
  memory: AgentMemory
  onRemove: (memoryId: number) => void
}

function MemoryRow({ memory, onRemove }: MemoryRowProps): JSX.Element {
  return (
    <li className="group flex items-start gap-2 rounded-lg px-3 py-2 hover:bg-[var(--cat-hover)]">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] leading-snug break-words text-[var(--cat-ink)]">{memory.text}</p>
        <p className="mt-0.5 text-[11px] text-[var(--cat-ink-3)]">{SOURCE_LABEL[memory.source]}</p>
      </div>
      <button
        type="button"
        onClick={() => onRemove(memory.id)}
        aria-label={`Delete note: ${memory.text}`}
        className="hover:text-primary-ink mt-0.5 shrink-0 rounded p-0.5 text-[var(--cat-ink-3)]"
      >
        <X size={14} />
      </button>
    </li>
  )
}

interface SuggestionRowProps {
  memory: AgentMemory
  /** False when memory is full: a note has to go before another is kept. */
  canKeep: boolean
  onAccept: (memoryId: number) => void
  onDismiss: (memoryId: number) => void
}

const SMALL_BUTTON =
  'h-7 rounded-md border border-[var(--cat-border)] px-2.5 text-[12px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none disabled:opacity-50'

/** A note proposed from the owner's own feedback: the Agent ignores it until it is kept. */
function SuggestionRow(props: SuggestionRowProps): JSX.Element {
  const { memory, canKeep, onAccept, onDismiss } = props
  return (
    <li className="mx-2 mb-1.5 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-hover)] px-3 py-2.5">
      <p className="text-[11px] font-semibold tracking-[0.06em] text-[var(--cat-ink-3)] uppercase">
        Suggested
      </p>
      <p className="mt-1 text-[13px] leading-snug break-words text-[var(--cat-ink)]">
        {memory.text}
      </p>
      {memory.evidence && (
        <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--cat-ink-3)]">
          {memory.evidence}
        </p>
      )}
      <div className="mt-2 flex gap-1.5">
        <button
          type="button"
          onClick={() => onAccept(memory.id)}
          disabled={!canKeep}
          className={`${SMALL_BUTTON} bg-[var(--cat-card)] font-semibold`}
        >
          Keep
        </button>
        <button type="button" onClick={() => onDismiss(memory.id)} className={SMALL_BUTTON}>
          Dismiss
        </button>
      </div>
    </li>
  )
}

interface AddNoteProps {
  saving: boolean
  full: boolean
  onAdd: (text: string, onSaved: () => void) => void
}

function AddNote({ saving, full, onAdd }: AddNoteProps): JSX.Element {
  const [text, setText] = useState('')
  const submit = (event: FormEvent): void => {
    event.preventDefault()
    const note = text.trim()
    if (note) onAdd(note, () => setText(''))
  }
  if (full) {
    return (
      <p className="border-t border-[var(--cat-border)] px-3 py-2.5 text-[12px] text-[var(--cat-ink-3)]">
        Memory is full. Delete a note to add another.
      </p>
    )
  }
  return (
    <form onSubmit={submit} className="flex gap-2 border-t border-[var(--cat-border)] p-2.5">
      <input
        value={text}
        onChange={event => setText(event.target.value)}
        maxLength={MEMORY_MAX_CHARS}
        placeholder="e.g. Write in British English"
        aria-label="Add a note for the Agent to remember"
        className="h-[34px] min-w-0 flex-1 rounded-md border border-[var(--cat-card-border)] bg-transparent px-2.5 text-[13px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[#e04a3d]/50 focus:outline-none"
      />
      <button
        type="submit"
        disabled={saving || !text.trim()}
        className="bg-primary h-[34px] shrink-0 rounded-md px-3 text-[13px] font-semibold text-white disabled:opacity-50"
      >
        Add
      </button>
    </form>
  )
}

interface MemoryNotesProps {
  orgSlug: string
  /** Show and add only the notes filed under this part of the brand; every note when left out. */
  topic?: string
}

/**
 * The saved notes, the suggestions waiting for the owner, and the box to add a note:
 * the body of the Memory menu, and of each brand item in the brain.
 */
export function MemoryNotes({ orgSlug, topic }: MemoryNotesProps): JSX.Element {
  const memory = useAgentMemory(orgSlug, true)
  const about = (row: AgentMemory): boolean => !topic || row.topic === topic
  const kept = memory.memories.filter(about)
  const suggested = memory.suggestions.filter(about)
  const full = memory.limit > 0 && memory.memories.length >= memory.limit
  const empty = !memory.loading && kept.length + suggested.length === 0
  return (
    <>
      <ul className="min-h-0 flex-1 overflow-y-auto px-1 pb-1">
        {suggested.map(row => (
          <SuggestionRow
            key={row.id}
            memory={row}
            canKeep={!full}
            onAccept={memory.accept}
            onDismiss={memory.remove}
          />
        ))}
        {kept.map(row => (
          <MemoryRow key={row.id} memory={row} onRemove={memory.remove} />
        ))}
      </ul>
      {memory.loading && <p className="px-3 pb-2 text-[12px] text-[var(--cat-ink-3)]">Loading…</p>}
      {empty && <p className="px-3 pb-2 text-[12px] text-[var(--cat-ink-3)]">Nothing saved yet.</p>}
      {memory.error && (
        <p role="alert" className="text-primary-ink px-3 pb-2 text-[12px]">
          {memory.error}
        </p>
      )}
      <AddNote
        saving={memory.saving}
        full={full}
        onAdd={(text, onSaved) => memory.add({ text, topic }, onSaved)}
      />
    </>
  )
}

function MemoryPanel({ orgSlug }: Pick<MemoryNotesProps, 'orgSlug'>): JSX.Element {
  return (
    <div className={PANEL}>
      <div className="px-3 pt-3 pb-2">
        <p className="text-[13px] font-semibold text-[var(--cat-ink)]">What the Agent remembers</p>
        <p className="mt-0.5 text-[12px] leading-snug text-[var(--cat-ink-3)]">
          Preferences and facts it keeps in mind in every chat and scheduled run. Tell it in chat,
          or add one here.
        </p>
      </div>
      <MemoryNotes orgSlug={orgSlug} />
    </div>
  )
}

interface AgentMemoryMenuProps {
  orgSlug: string
}

/** "Memory" menu in the top bar: the notes the Agent keeps about the brand, to read, add and delete. */
export function AgentMemoryMenu({ orgSlug }: AgentMemoryMenuProps): JSX.Element {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        type="button"
        className={TOP_BAR_CHIP}
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        <Brain size={15} /> <span className="hidden sm:inline">Memory</span>{' '}
        <ChevronDown size={14} />
      </button>
      {open && (
        <>
          <button
            aria-hidden
            tabIndex={-1}
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <MemoryPanel orgSlug={orgSlug} />
        </>
      )}
    </div>
  )
}

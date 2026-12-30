'use client'

import type { RefObject } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { Plus } from '@/lib/icons'

const MAX_PROMPT_LENGTH = 2000

const FIELD =
  'block w-full resize-none rounded-md border border-[var(--cat-border)] bg-transparent px-3 py-2 text-[13px] leading-[19px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[var(--cat-ink-3)] focus:outline-none'
const CANCEL =
  'inline-flex h-[34px] items-center rounded-md border border-[var(--cat-border)] px-3 text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)]'

interface NewPromptFormProps {
  fieldRef: RefObject<HTMLTextAreaElement | null>
  text: string
  isAdding: boolean
  onChange: (text: string) => void
  onSubmit: (text: string) => void
  onCancel: () => void
}

/** The text box and buttons inside the "New prompt" popup. */
export function NewPromptForm(props: NewPromptFormProps): JSX.Element {
  const { fieldRef, text, isAdding, onChange, onSubmit, onCancel } = props
  const trimmed = text.trim()

  const submit = (): void => {
    if (trimmed && !isAdding) onSubmit(trimmed)
  }

  return (
    <>
      <textarea
        ref={fieldRef}
        value={text}
        onChange={e => onChange(e.target.value.slice(0, MAX_PROMPT_LENGTH))}
        onKeyDown={e => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
        }}
        rows={3}
        aria-label="Prompt"
        placeholder='e.g. "What are the best GEO tools for e-commerce brands?"'
        className={FIELD}
      />
      <p className="mt-2 text-[12px] leading-[17px] text-[var(--cat-ink-3)]">
        Every AI engine answers it within a minute, then again on each analysis.
      </p>
      <div className="mt-3.5 flex items-center justify-end gap-2">
        <button type="button" onClick={onCancel} className={CANCEL}>
          Cancel
        </button>
        <PrimaryButton icon={Plus} disabled={!trimmed || isAdding} onClick={submit}>
          {isAdding ? 'Tracking…' : 'Track prompt'}
        </PrimaryButton>
      </div>
    </>
  )
}

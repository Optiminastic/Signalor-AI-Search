import { useState } from 'react'

import { Pencil, Plus, X } from '@/lib/icons'

import type { SuggestedPrompts } from '../use-suggested-prompts'

import { BottomSheet } from './bottom-sheet'
import { MAX_PHONE_PROMPTS, withDraft, type PromptDraft } from './prompt-draft'
import { PromptWriter } from './prompt-writer'

const ICON_BUTTON = 'grid size-10 shrink-0 place-items-center text-neutral-500'

interface PromptLineProps {
  index: number
  prompt: string
  onEdit: () => void
  onRemove: () => void
}

function PromptLine({ index, prompt, onEdit, onRemove }: PromptLineProps): JSX.Element {
  return (
    <div className="flex items-center py-2">
      <p className="text-foreground min-w-0 flex-1 py-1 pr-2 text-[15px] leading-snug break-words">
        {prompt}
      </p>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit prompt ${index + 1}`}
        className={ICON_BUTTON}
      >
        <Pencil className="size-4" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove prompt ${index + 1}`}
        className={`${ICON_BUTTON} -mr-2.5`}
      >
        <X className="size-4" />
      </button>
    </div>
  )
}

interface PromptSheetProps {
  open: boolean
  suggested: SuggestedPrompts
  onClose: () => void
}

/** Changes, removes or adds prompts on a phone. Adding stops at ten. */
export function PromptSheet({ open, suggested, onClose }: PromptSheetProps): JSX.Element {
  const { prompts, setPrompts } = suggested
  const [draft, setDraft] = useState<PromptDraft | null>(null)

  /** Keeps what is being written, then opens another prompt or none. */
  const keepAnd = (next: PromptDraft | null): void => {
    const kept = withDraft(prompts, draft)
    if (kept !== prompts) setPrompts(kept)
    setDraft(next)
  }
  const remove = (index: number): void => {
    setPrompts(prompts.filter((_, i) => i !== index))
    setDraft(null)
  }
  const writer = (label: string): JSX.Element | null =>
    draft && (
      <PromptWriter
        label={label}
        text={draft.text}
        onChange={text => setDraft({ ...draft, text })}
        onSave={() => keepAnd(null)}
        onCancel={() => setDraft(null)}
      />
    )

  const adding = draft !== null && draft.index >= prompts.length
  return (
    <BottomSheet
      open={open}
      title="Prompts"
      description={`Up to ${MAX_PHONE_PROMPTS} questions a buyer would ask AI.`}
      onClose={() => {
        keepAnd(null)
        onClose()
      }}
    >
      <ol className="divide-y divide-neutral-200">
        {prompts.map((prompt, index) => (
          <li key={prompt}>
            {draft?.index === index ? (
              writer(`Edit prompt ${index + 1}`)
            ) : (
              <PromptLine
                index={index}
                prompt={prompt}
                onEdit={() => keepAnd({ index, text: prompt })}
                onRemove={() => remove(index)}
              />
            )}
          </li>
        ))}
        {adding && <li>{writer('New prompt')}</li>}
      </ol>
      {!adding && prompts.length < MAX_PHONE_PROMPTS && (
        <button
          type="button"
          onClick={() => keepAnd({ index: prompts.length, text: '' })}
          className="text-foreground mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-[14px] border border-neutral-300 bg-white text-[15px] font-medium"
        >
          <Plus className="size-4" aria-hidden />
          Add prompt
        </button>
      )}
    </BottomSheet>
  )
}

import { useState } from 'react'

import { PromptEditor } from './prompt-editor'
import { PROMPT_GRID, PromptRow } from './prompt-row'
import type { PromptVolumes } from './use-prompt-volumes'

interface PromptListProps {
  prompts: string[]
  volumes: PromptVolumes
  onChange: (prompts: string[]) => void
}

/** The prompts to track, each with its keyword and monthly searches. An empty one opens for writing. */
export function PromptList({ prompts, volumes, onChange }: PromptListProps): JSX.Element {
  const [editing, setEditing] = useState<{ index: number; text: string } | null>(null)
  const blank = prompts.indexOf('')
  const open = editing ?? (blank >= 0 ? { index: blank, text: '' } : null)

  const replace = (index: number, text: string): void => {
    onChange(prompts.map((p, i) => (i === index ? text.trim() : p)).filter(Boolean))
    setEditing(null)
  }

  return (
    <div className="shadow-input @container overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div
        className={`${PROMPT_GRID} hidden bg-neutral-50 py-2 text-xs text-neutral-500 @2xl:grid`}
      >
        <span className="text-right">#</span>
        <span>Prompt</span>
        <span>Keyword</span>
        <span>Searches</span>
      </div>
      {prompts.map((prompt, index) => (
        <div key={index} className="border-t border-neutral-200 first:border-t-0">
          {open?.index === index ? (
            <PromptEditor
              index={index}
              text={open.text}
              onChange={text => setEditing({ index, text })}
              onSave={() => replace(index, open.text)}
              onCancel={() => replace(index, prompt)}
            />
          ) : (
            <PromptRow
              index={index}
              prompt={prompt}
              row={volumes.byPrompt.get(prompt.trim())}
              market={volumes.market}
              loading={volumes.loading}
              onEdit={() => setEditing({ index, text: prompt })}
              onRemove={() => onChange(prompts.filter((_, i) => i !== index))}
            />
          )}
        </div>
      ))}
    </div>
  )
}

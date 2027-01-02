'use client'

import { useState } from 'react'

import { Plus } from '@/lib/icons'

import { ONBOARDING_INPUT_CLASS } from './input-class'

/** Room is left under the tracker's 25 for the keywords the agent picks itself. */
const MAX_KEYWORDS = 15

/** One keyword as it is stored: lower case, single spaces. */
function normalize(text: string): string {
  return text.toLowerCase().split(/\s+/).filter(Boolean).join(' ')
}

interface AddKeywordProps {
  keywords: string[]
  onAdd: (keyword: string) => void
}

/** A box to type one more keyword to track. */
export function AddKeyword({ keywords, onAdd }: AddKeywordProps): JSX.Element {
  const [text, setText] = useState('')
  const keyword = normalize(text)
  const full = keywords.length >= MAX_KEYWORDS
  const canAdd = keyword !== '' && !full && !keywords.includes(keyword)

  const add = (): void => {
    if (!canAdd) return
    onAdd(keyword)
    setText('')
  }

  return (
    <form
      className="flex gap-2"
      onSubmit={event => {
        event.preventDefault()
        add()
      }}
    >
      <input
        value={text}
        onChange={event => setText(event.target.value)}
        disabled={full}
        maxLength={120}
        placeholder={
          full ? `Up to ${MAX_KEYWORDS} keywords` : 'Add a keyword, e.g. crm for startups'
        }
        aria-label="Add a keyword"
        className={ONBOARDING_INPUT_CLASS}
      />
      <button
        type="submit"
        disabled={!canAdd}
        className="shadow-input text-foreground flex h-[38px] shrink-0 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 text-sm font-medium transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="h-3.5 w-3.5" />
        Add
      </button>
    </form>
  )
}

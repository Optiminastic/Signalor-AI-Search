'use client'

import { useState, type FormEvent } from 'react'

import { PLAN_FIELD, PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'

interface KeywordsToolbarProps {
  checking: boolean
  error: string | null
  onAdd: (keyword: string) => void
  onRefresh: () => void
}

/** Add a keyword to track, or check Google now. */
export function KeywordsToolbar({
  checking,
  error,
  onAdd,
  onRefresh,
}: KeywordsToolbarProps): JSX.Element {
  const [text, setText] = useState('')
  const submit = (event: FormEvent): void => {
    event.preventDefault()
    if (!text.trim()) return
    onAdd(text)
    setText('')
  }
  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Keyword to track"
          className={`${PLAN_FIELD} w-full max-w-[340px]`}
          placeholder="Add a keyword, e.g. running shoes"
          maxLength={120}
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <button type="submit" className={PLAN_OUTLINE_BUTTON}>
          Track keyword
        </button>
        <button
          type="button"
          className={PLAN_OUTLINE_BUTTON}
          disabled={checking}
          onClick={onRefresh}
        >
          {checking ? 'Checking Google...' : 'Check now'}
        </button>
      </form>
      {error ? <p className="text-[12px] text-[#e04a3d]">{error}</p> : null}
    </div>
  )
}

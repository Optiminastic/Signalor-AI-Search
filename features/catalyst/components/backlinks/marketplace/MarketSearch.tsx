'use client'

import { useEffect, useState } from 'react'

import { SEARCH_FIELD } from '@/features/catalyst/components/control-styles'
import { Search } from '@/lib/icons'

const TYPING_PAUSE_MS = 300

interface MarketSearchProps {
  value: string
  onChange: (value: string) => void
}

/** Domain search. Waits for a pause in typing before it asks the server. */
export function MarketSearch({ value, onChange }: MarketSearchProps): JSX.Element {
  const [text, setText] = useState(value)

  useEffect(() => {
    if (text.trim() === value) return
    const timer = setTimeout(() => onChange(text.trim()), TYPING_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [text, value, onChange])

  return (
    <div className="relative">
      <Search
        size={15}
        className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--cat-ink-3)]"
        aria-hidden
      />
      <input
        type="search"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Search domains"
        aria-label="Search domains"
        className={`${SEARCH_FIELD} !pr-2`}
      />
    </div>
  )
}

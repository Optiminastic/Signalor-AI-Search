'use client'

import { useEffect, useState } from 'react'

import { Search } from '@/lib/icons'

interface ExplorerSearchProps {
  value: string
  placeholder: string
  onCommit: (value: string) => void
}

/**
 * Search that waits for a pause in typing before asking the server (each ask is paid).
 * Render it with `key={value}` so it resets when the address changes underneath it.
 */
export function ExplorerSearch({ value, placeholder, onCommit }: ExplorerSearchProps): JSX.Element {
  const [draft, setDraft] = useState(value)
  useEffect(() => {
    if (draft === value) return
    const timer = setTimeout(() => onCommit(draft.trim()), 600)
    return () => clearTimeout(timer)
  }, [draft, value, onCommit])
  return (
    <label className="relative inline-flex min-w-[200px] flex-1 sm:max-w-[300px]">
      <Search
        size={14}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--cat-ink-3)]"
      />
      <input
        aria-label={placeholder}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        placeholder={placeholder}
        className="h-[34px] w-full rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] pr-3 pl-8 text-[13px] text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]"
      />
    </label>
  )
}

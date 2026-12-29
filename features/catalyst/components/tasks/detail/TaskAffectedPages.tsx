'use client'

import { useState } from 'react'

import { ExternalLink } from '@/lib/icons'

/** Pages shown before the list asks to be expanded. */
const PAGES_COLLAPSED = 5

interface ShowAllToggleProps {
  showAll: boolean
  total: number
  onToggle: () => void
}

function ShowAllToggle({ showAll, total, onToggle }: ShowAllToggleProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="self-start text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
    >
      {showAll ? 'Show fewer pages' : `Show all ${total} pages`}
    </button>
  )
}

/** Where this action points on the live web. Every page is reachable, none is hidden behind a count. */
export function TaskAffectedPages({ pages }: { pages: string[] }): JSX.Element {
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? pages : pages.slice(0, PAGES_COLLAPSED)
  if (pages.length === 0) {
    return (
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">No page recorded for this finding.</p>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1.5">
        {shown.map(url => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              title={url}
              className="inline-flex max-w-full min-w-0 items-center gap-1.5 text-[13px] text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
            >
              <ExternalLink size={12} className="shrink-0 text-[var(--cat-ink-3)]" />
              <span className="truncate underline decoration-[var(--cat-border)] underline-offset-2">
                {url.replace(/^https?:\/\//, '')}
              </span>
            </a>
          </li>
        ))}
      </ul>
      {pages.length > PAGES_COLLAPSED && (
        <ShowAllToggle
          showAll={showAll}
          total={pages.length}
          onToggle={() => setShowAll(v => !v)}
        />
      )}
    </div>
  )
}

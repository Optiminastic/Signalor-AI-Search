'use client'

import type { SummaryItem } from '@/features/catalyst/approval-groups'

interface ApprovalSummaryProps {
  items: SummaryItem[]
}

function jumpTo(section: string): void {
  // A block body on purpose: scrollIntoView can return a Promise in newer browsers.
  document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** What is on this tab at a glance, when there is more than one thing; each count jumps to its section. */
export function ApprovalSummary({ items }: ApprovalSummaryProps): JSX.Element | null {
  if (items.length < 2) return null
  return (
    <ul
      aria-label="Summary"
      className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-[var(--cat-ink-2)]"
    >
      {items.map(item => (
        <li key={item.section}>
          <button
            type="button"
            onClick={() => jumpTo(item.section)}
            className={`inline-flex items-center gap-1.5 rounded-sm underline-offset-2 hover:text-[var(--cat-ink)] hover:underline focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none ${
              item.needsYou ? 'font-medium text-[var(--cat-ink)]' : ''
            }`}
          >
            {item.needsYou && <span aria-hidden className="bg-primary size-1.5 rounded-full" />}
            <span className="tabular-nums">{item.label}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

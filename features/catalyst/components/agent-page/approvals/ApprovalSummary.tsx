'use client'

import type { SummaryItem } from '@/features/catalyst/approval-groups'

interface ApprovalSummaryProps {
  items: SummaryItem[]
}

function jumpTo(section: string): void {
  // A block body on purpose: scrollIntoView can return a Promise in newer browsers.
  document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** What is on this tab at a glance; each count jumps to its section. */
export function ApprovalSummary({ items }: ApprovalSummaryProps): JSX.Element | null {
  if (items.length === 0) return null
  return (
    <ul aria-label="Summary" className="flex flex-wrap gap-2">
      {items.map(item => (
        <li key={item.section}>
          <button
            type="button"
            onClick={() => jumpTo(item.section)}
            className={`inline-flex h-[34px] items-center gap-2 rounded-md border px-3 text-[12.5px] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none ${
              item.needsYou
                ? 'border-[var(--cat-border)] bg-[var(--cat-card)] font-medium text-[var(--cat-ink)]'
                : 'border-transparent text-[var(--cat-ink-2)]'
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

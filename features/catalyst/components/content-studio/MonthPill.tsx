'use client'

import { canMove, dragEntry } from '@/features/catalyst/components/content-studio/calendar-dnd'
import {
  STATUS_DOT,
  STATUS_LABEL,
} from '@/features/catalyst/components/content-studio/calendar-status'
import type { DraftSummary } from '@/lib/api/content-drafts'
import { Loader2 } from '@/lib/icons'

/** One page in a month cell: a status dot and its title. Opens it, or zooms to its week. */
export function MonthPill({
  e,
  onActivate,
}: {
  e: DraftSummary
  onActivate: (e: DraftSummary) => void
}): JSX.Element {
  const movable = canMove(e)
  const label = e.title || e.topic
  return (
    <li>
      <button
        type="button"
        draggable={movable}
        onDragStart={movable ? event => dragEntry(event, e.id) : undefined}
        onClick={() => onActivate(e)}
        title={`${STATUS_LABEL[e.status]}: ${label}`}
        className={`flex h-5 w-full items-center gap-1.5 rounded px-1 text-left text-[11px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:outline-2 focus-visible:outline-[#e04a3d] md:h-6 md:px-1.5 ${e.status === 'published' ? 'text-[var(--cat-ink-2)]' : ''} ${movable ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        {e.status === 'generating' ? (
          <Loader2
            size={10}
            className="shrink-0 animate-spin text-[var(--cat-ink-3)]"
            aria-hidden
          />
        ) : (
          <span className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT[e.status]}`} aria-hidden />
        )}
        <span className="hidden truncate md:inline">{label}</span>
        <span className="sr-only">, {STATUS_LABEL[e.status]}</span>
      </button>
    </li>
  )
}

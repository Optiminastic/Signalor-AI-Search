'use client'

import { canMove, dragEntry } from '@/features/catalyst/components/content-studio/calendar-dnd'
import {
  leadStage,
  STATUS_DOT,
  STATUS_LABEL,
} from '@/features/catalyst/components/content-studio/calendar-status'
import { EntryTools } from '@/features/catalyst/components/content-studio/EntryTools'
import type { DraftSummary } from '@/lib/api/content-drafts'
import { Eye, Loader2, PenLine, Sparkles } from '@/lib/icons'

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

function StatusLine({ e }: { e: DraftSummary }): JSX.Element {
  return (
    <p className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--cat-ink-2)]">
      {e.status === 'generating' ? (
        <Loader2 size={11} className="animate-spin text-[var(--cat-ink-3)]" aria-hidden />
      ) : (
        <span className={`size-1.5 rounded-full ${STATUS_DOT[e.status]}`} aria-hidden />
      )}
      {STATUS_LABEL[e.status]}
      {e.in_sow && (
        <span className="ml-auto rounded bg-[rgba(79,124,255,0.1)] px-1 text-[10px] font-semibold text-[#3a5fd0]">
          SOW
        </span>
      )}
    </p>
  )
}

/** Keyword demand and buying stage, once the page has a keyword. */
function Facts({ e }: { e: DraftSummary }): JSX.Element | null {
  const stage = leadStage(e.funnel)
  const parts = [
    e.search_volume !== null ? `${compact.format(e.search_volume)}/mo` : null,
    e.keyword_difficulty !== null ? `KD ${e.keyword_difficulty}` : null,
  ].filter(Boolean)
  if (!stage && parts.length === 0) return null
  return (
    <p className="flex flex-wrap gap-x-2 text-[11px] text-[var(--cat-ink-3)] tabular-nums">
      {stage && <span title="Main buying stage of people searching this keyword">{stage}</span>}
      {parts.length > 0 && <span>{parts.join(' · ')}</span>}
    </p>
  )
}

interface ActionProps {
  e: DraftSummary
  busy: boolean
  onOpen: (id: number) => void
  onWrite: (id: number) => void
  onUnschedule: (id: number) => void
  onDelete: (id: number) => void
}

const ACTION =
  'inline-flex h-6 items-center gap-1 self-start rounded-md px-1.5 -mx-1.5 text-[11px] font-medium text-[#c53f34] transition-colors hover:bg-[rgba(224,74,61,0.08)] focus-visible:outline-2 focus-visible:outline-[#e04a3d] disabled:opacity-50'

function EntryAction({ e, busy, onOpen, onWrite }: ActionProps): JSX.Element | null {
  if (e.status === 'generating') return null
  if (e.status === 'queued' || e.status === 'failed') {
    return (
      <button type="button" onClick={() => onWrite(e.id)} disabled={busy} className={ACTION}>
        {busy ? <Loader2 size={11} className="animate-spin" /> : <Sparkles size={11} />}
        {e.status === 'failed' ? 'Try again' : 'Write now'}
      </button>
    )
  }
  const published = e.status === 'published'
  return (
    <button type="button" onClick={() => onOpen(e.id)} className={ACTION}>
      {published ? <Eye size={11} /> : <PenLine size={11} />}
      {published ? 'View' : 'Review'}
    </button>
  )
}

/** One planned page in the week view: status, the prompt or title, demand, the next step. */
export function CalendarEntry(props: ActionProps): JSX.Element {
  const { e } = props
  const movable = canMove(e)
  return (
    <li
      draggable={movable}
      onDragStart={movable ? event => dragEntry(event, e.id) : undefined}
      className={`flex flex-col gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] p-2 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-[border-color,box-shadow] hover:border-[var(--cat-ink-3)]/40 hover:shadow-[0_2px_6px_rgba(16,24,40,0.08)] ${movable ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <StatusLine e={e} />
      <p className="line-clamp-3 text-[12px] leading-snug font-medium break-words text-[var(--cat-ink)]">
        {e.title || e.topic}
      </p>
      <Facts e={e} />
      <div className="flex items-center justify-between gap-1">
        <EntryAction {...props} />
        <EntryTools e={e} onUnschedule={props.onUnschedule} onDelete={props.onDelete} />
      </div>
    </li>
  )
}

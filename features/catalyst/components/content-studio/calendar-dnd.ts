/** Drag and drop between the ideas rail and calendar days (native HTML5 DnD). */
import type { DragEvent } from 'react'

import type { DraftSummary } from '@/lib/api/content-drafts'

const ENTRY = 'application/x-signalor-entry'
const IDEA = 'application/x-signalor-idea'

export type CalendarDrop =
  | { kind: 'entry'; id: number }
  | { kind: 'idea'; prompt: string; gapId: number }

/** Entries still waiting to be published can move to another day; writing ones can't. */
export function canMove(e: DraftSummary): boolean {
  return e.status === 'queued' || e.status === 'ready' || e.status === 'failed'
}

export function dragEntry(event: DragEvent, id: number): void {
  event.dataTransfer.setData(ENTRY, String(id))
  event.dataTransfer.effectAllowed = 'move'
}

export function dragIdea(event: DragEvent, prompt: string, gapId: number): void {
  event.dataTransfer.setData(IDEA, JSON.stringify({ prompt, gapId }))
  event.dataTransfer.effectAllowed = 'copy'
}

export function isCalendarDrag(event: DragEvent): boolean {
  const types = Array.from(event.dataTransfer.types)
  return types.includes(ENTRY) || types.includes(IDEA)
}

export function readDrop(event: DragEvent): CalendarDrop | null {
  const id = Number(event.dataTransfer.getData(ENTRY))
  if (id) return { kind: 'entry', id }
  const raw = event.dataTransfer.getData(IDEA)
  if (!raw) return null
  const { prompt, gapId } = JSON.parse(raw) as { prompt: string; gapId: number }
  return { kind: 'idea', prompt, gapId }
}

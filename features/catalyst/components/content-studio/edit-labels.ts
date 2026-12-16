import type { EditStatus, PageEdit } from '@/lib/api/page-enhancer'

export const EDIT_STATUS: Record<EditStatus, { label: string; cls: string }> = {
  queued: { label: 'Queued', cls: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]' },
  applying: { label: 'Applying…', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  applied: {
    label: 'On your page',
    cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  failed: { label: 'Not applied', cls: 'bg-[#e04a3d]/12 text-[#e04a3d]' },
  unknown: { label: 'Check your page', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  undoing: { label: 'Undoing…', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  undone: { label: 'Undone', cls: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]' },
}

/** The newest edit made from one suggestion, if any. */
export function latestEdit(edits: PageEdit[], suggestionId: number): PageEdit | undefined {
  return edits
    .filter(e => e.suggestion_id === suggestionId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))[0]
}

/** Whether a new edit can be started for this suggestion. */
export function canApply(edit: PageEdit | undefined): boolean {
  return !edit || edit.status === 'failed' || edit.status === 'undone'
}

/** One line on what the live page shows after the edit. */
export function liveNote(edit: PageEdit): string {
  if (edit.status !== 'applied') return ''
  if (edit.live_ok === true) return 'Seen on the live page.'
  if (edit.live_ok === false) return 'Saved. Your site may take a few minutes to show it.'
  return 'Saved.'
}

export const TAG_LABEL: Record<string, string> = {
  h1: 'Main heading',
  h2: 'Heading',
  h3: 'Subheading',
  p: 'Paragraph',
  li: 'List item',
}

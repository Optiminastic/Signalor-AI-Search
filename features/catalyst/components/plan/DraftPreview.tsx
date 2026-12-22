import { DraftRowItem } from '@/features/catalyst/components/plan/DraftRowItem'
import type { DraftResult } from '@/features/catalyst/plan/plan-import-text'
import type { DraftEdit } from '@/hooks/useDeliverableImport'

interface DraftPreviewProps {
  draft: DraftResult
  onEdit: (index: number, edit: DraftEdit) => void
  onRemove: (index: number) => void
}

function Skipped({ skipped }: { skipped: DraftResult['skipped'] }): JSX.Element | null {
  if (skipped.length === 0) return null
  return (
    <details className="text-[12px] text-[var(--cat-ink-2)]">
      <summary className="cursor-pointer">
        {skipped.length} {skipped.length === 1 ? 'line' : 'lines'} skipped
      </summary>
      <ul className="mt-1.5 flex flex-col gap-0.5 pl-4 text-[11.5px] text-[var(--cat-ink-3)]">
        {skipped.slice(0, 20).map(s => (
          <li key={`${s.line}-${s.message}`}>
            {s.line > 0 ? `Line ${s.line}: ` : ''}
            {s.message}
          </li>
        ))}
      </ul>
    </details>
  )
}

/** Review before adding: every found deliverable with its pillar and owner, plus what was skipped. */
export function DraftPreview({ draft, onEdit, onRemove }: DraftPreviewProps): JSX.Element {
  const guessed = draft.rows.filter(r => r.pillarGuessed || r.ownerGuessed).length
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[12.5px] text-[var(--cat-ink-2)]">
        Found <strong className="font-semibold text-[var(--cat-ink)]">{draft.rows.length}</strong>{' '}
        {draft.rows.length === 1 ? 'deliverable' : 'deliverables'}
        {guessed > 0 && <>. Fields marked auto were guessed, so check them.</>}
      </p>
      <ul
        aria-label="Deliverables to add"
        className="max-h-[300px] overflow-y-auto rounded-lg border border-[var(--cat-card-border)]"
      >
        {draft.rows.map((row, i) => (
          <DraftRowItem
            key={row.title}
            row={row}
            onEdit={edit => onEdit(i, edit)}
            onRemove={() => onRemove(i)}
          />
        ))}
      </ul>
      <Skipped skipped={draft.skipped} />
    </div>
  )
}

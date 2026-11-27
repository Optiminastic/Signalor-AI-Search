import type { ImportResult } from '@/features/catalyst/plan/plan-csv'
import { X } from '@/lib/icons'

/** Rows skipped beyond this are summarised as "and N more". */
const ERRORS_SHOWN = 5

interface ImportResultBannerProps {
  result: ImportResult
  onClose: () => void
}

/** What an import did: how many rows were added and why any were skipped. */
export function ImportResultBanner({ result, onClose }: ImportResultBannerProps): JSX.Element {
  const added = result.rows.length
  const skipped = result.errors.length
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 py-3 text-[13px]"
    >
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[var(--cat-ink)]">
          Imported {added} {added === 1 ? 'deliverable' : 'deliverables'}
          {skipped > 0 && (
            <span className="text-[#b45309] dark:text-[#fbbf24]"> · skipped {skipped}</span>
          )}
        </p>
        {skipped > 0 && (
          <ul className="mt-1 flex flex-col gap-0.5 text-[12px] text-[var(--cat-ink-2)]">
            {result.errors.slice(0, ERRORS_SHOWN).map(e => (
              <li key={`${e.line}-${e.message}`}>
                {e.line > 0 ? `Line ${e.line}: ${e.message}` : e.message}
              </li>
            ))}
            {skipped > ERRORS_SHOWN && <li>and {skipped - ERRORS_SHOWN} more</li>}
          </ul>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        className="grid size-7 place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
      >
        <X size={15} />
      </button>
    </div>
  )
}

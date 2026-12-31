import { PLAN_CARD, PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import {
  changeLabel,
  positionLabel,
  type ChangeTone,
  type KeywordRow,
} from '@/features/catalyst/signals/keyword-view-model'

interface KeywordsTableProps {
  rows: KeywordRow[]
  onRemove: (keyword: string) => void
}

const COLUMNS: { label: string; className: string }[] = [
  { label: 'Keyword', className: '' },
  { label: 'Google position', className: 'w-[160px]' },
  { label: 'Change', className: 'w-[120px]' },
  { label: 'Ranking page', className: 'w-[30%]' },
  { label: '', className: 'w-[60px]' },
]

const TONE: Record<ChangeTone, string> = {
  up: 'text-emerald-600',
  down: 'text-[#e04a3d]',
  flat: 'text-[var(--cat-ink-3)]',
}

function pageName(row: KeywordRow): string {
  if (row.locked || !row.url) return '-'
  return row.title || row.url
}

function Row({ row, onRemove }: { row: KeywordRow; onRemove: () => void }): JSX.Element {
  const change = changeLabel(row)
  return (
    <tr className="border-t border-[var(--cat-card-border)]">
      <td className={`${PLAN_TD} max-w-0 truncate font-medium`}>{row.keyword}</td>
      <td className={`${PLAN_TD} tabular-nums`}>{positionLabel(row)}</td>
      <td className={`${PLAN_TD} ${TONE[change.tone]}`}>{change.text}</td>
      <td className={`${PLAN_TD} max-w-0 truncate text-[var(--cat-ink-2)]`}>{pageName(row)}</td>
      <td className={`${PLAN_TD} text-right`}>
        {row.locked ? null : (
          <button
            type="button"
            aria-label={`Stop tracking ${row.keyword}`}
            className="text-[12px] text-[var(--cat-ink-3)] hover:text-[#e04a3d]"
            onClick={onRemove}
          >
            Remove
          </button>
        )}
      </td>
    </tr>
  )
}

/** Each tracked keyword with where the brand sits on Google and how that moved. */
export function KeywordsTable({ rows, onRemove }: KeywordsTableProps): JSX.Element {
  return (
    <section className={PLAN_CARD}>
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {COLUMNS.map(c => (
              <th key={c.label} className={`${PLAN_TH} ${c.className}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            // Masked rows all read the same placeholder, so the place in the list keys them too.
            <Row key={`${row.keyword}-${index}`} row={row} onRemove={() => onRemove(row.keyword)} />
          ))}
        </tbody>
      </table>
    </section>
  )
}

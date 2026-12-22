import { PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import {
  compactNumber,
  namedIn,
  platformLabel,
} from '@/features/catalyst/signals/ai-mentions-view-model'
import type { AiMentionQuestion } from '@/lib/api/ai-mentions'

interface QuestionsTableProps {
  questions: AiMentionQuestion[]
  brand: string
  includeBrand: boolean
  onOpen: (index: number) => void
}

const COLUMNS: { label: string; className: string }[] = [
  { label: 'Question', className: '' },
  { label: 'Platform', className: 'w-[150px]' },
  { label: 'Searches / mo', className: 'w-[120px] text-right' },
  { label: 'Who’s named', className: 'w-[28%]' },
]

interface RowProps {
  q: AiMentionQuestion
  named: string[]
  onOpen: () => void
}

function Row({ q, named, onOpen }: RowProps): JSX.Element {
  return (
    <tr
      className="cursor-pointer border-t border-[var(--cat-card-border)] hover:bg-[var(--cat-hover)]/40"
      onClick={onOpen}
    >
      <td className={`${PLAN_TD} max-w-0`}>
        <button
          type="button"
          className="block w-full truncate text-left font-medium first-letter:uppercase"
          onClick={e => {
            e.stopPropagation()
            onOpen()
          }}
        >
          {q.question}
        </button>
      </td>
      <td className={`${PLAN_TD} text-[var(--cat-ink-2)]`}>{platformLabel(q.platform)}</td>
      <td className={`${PLAN_TD} text-right tabular-nums`}>{compactNumber(q.ai_search_volume)}</td>
      <td className={`${PLAN_TD} max-w-0 truncate text-[var(--cat-ink-2)]`}>
        {named.length ? named.join(', ') : '-'}
      </td>
    </tr>
  )
}

/** Real questions, biggest demand first; a row opens the answer and its sources. */
export function QuestionsTable({
  questions,
  brand,
  includeBrand,
  onOpen,
}: QuestionsTableProps): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] table-fixed">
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
          {questions.map((q, i) => (
            <Row
              key={`${q.platform}-${q.question}`}
              q={q}
              named={namedIn(q.competitors_named, brand, includeBrand)}
              onOpen={() => onOpen(i)}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

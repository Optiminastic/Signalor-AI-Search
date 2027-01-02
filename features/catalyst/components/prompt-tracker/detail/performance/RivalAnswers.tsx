import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { shortDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import type { OpenAnswer } from '@/features/catalyst/components/prompt-tracker/detail/performance/open-answer'
import type { ComparedAnswer, Outcome, RivalRow } from '@/features/catalyst/prompt-performance'

interface RivalAnswersProps {
  row: RivalRow
  onOpen: OpenAnswer
}

function Group({
  title,
  answers,
  onOpen,
}: {
  title: string
  answers: ComparedAnswer[]
  onOpen: OpenAnswer
}): JSX.Element | null {
  if (answers.length === 0) return null
  return (
    <div>
      <p className="text-[12px] text-[var(--cat-ink-3)]">{title}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {answers.map(a => (
          <button
            key={`${a.key}-${a.engine}`}
            type="button"
            title={`See ${a.label}'s response of ${shortDate(a.time)}`}
            onClick={() => onOpen(a)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cat-card-border)] px-2 py-1 text-[12px] text-[var(--cat-ink)] tabular-nums transition-colors hover:bg-[var(--cat-hover)]"
          >
            <EngineLogo name={a.label} size={13} />
            {shortDate(a.time)}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The answers behind one competitor's bar; each opens in the Overview tab. */
export function RivalAnswers({ row, onOpen }: RivalAnswersProps): JSX.Element {
  const pick = (which: Outcome): ComparedAnswer[] => row.answers.filter(a => a.outcome === which)
  return (
    <div className="mt-3 space-y-3">
      <Group title={`${row.name} comes first`} answers={pick('rival')} onOpen={onOpen} />
      <Group title="You come first" answers={pick('you')} onOpen={onOpen} />
      <Group title="Neither is mentioned" answers={pick('neither')} onOpen={onOpen} />
    </div>
  )
}

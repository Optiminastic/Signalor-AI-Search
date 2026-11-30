import {
  RESULT_HELP,
  RESULT_LABEL,
  type ResultLabel,
} from '@/features/catalyst/signals/signals-types'

/** Tinted pill with the label's word; the help text explains how sure the result is. */
const LOOK: Record<ResultLabel, string> = {
  direct: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
  likely: 'bg-[#e0ecff] text-[#1d4ed8] dark:bg-[#18233b] dark:text-[#93c5fd]',
  mixed: 'bg-[#fef3c7] text-[#92400e] dark:bg-[#2b2210] dark:text-[#fbbf24]',
  flat: 'border border-[var(--cat-control-border)] text-[var(--cat-ink-2)]',
  waiting: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
  unknown: 'border border-dashed border-[var(--cat-control-border)] text-[var(--cat-ink-3)]',
}

export function ResultPill({ result }: { result: ResultLabel }): JSX.Element {
  return (
    <span
      title={RESULT_HELP[result]}
      className={`inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-medium ${LOOK[result]}`}
    >
      {RESULT_LABEL[result]}
    </span>
  )
}

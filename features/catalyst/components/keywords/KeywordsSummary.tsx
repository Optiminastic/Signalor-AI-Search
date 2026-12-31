import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell } from '@/features/catalyst/components/StatCell'
import type { KeywordSummary } from '@/lib/api/keywords'

type Cell = Parameters<typeof StatCell>[0]

function cells(summary: KeywordSummary): Cell[] {
  return [
    {
      label: 'Keywords tracked',
      help: 'Searches you asked us to watch on Google.',
      value: String(summary.tracked),
      footer: 'checked every week',
    },
    {
      label: 'In the top 10',
      help: 'Keywords where your site is on the first page of Google.',
      value: String(summary.top10),
      footer: `of ${summary.tracked} tracked`,
    },
    {
      label: 'Moved up',
      help: 'Keywords that gained places since the last check.',
      value: String(summary.improved),
      footer: 'since the last check',
    },
    {
      label: 'Moved down',
      help: 'Keywords that lost places since the last check.',
      value: String(summary.declined),
      footer: 'since the last check',
    },
  ]
}

/** Keywords tracked, how many are on page one, and how many moved. */
export function KeywordsSummary({ summary }: { summary: KeywordSummary }): JSX.Element {
  return (
    <section
      aria-label="Keyword totals"
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-2 sm:divide-x xl:grid-cols-4`}
    >
      {cells(summary).map(cell => (
        <StatCell key={cell.label} {...cell} />
      ))}
    </section>
  )
}

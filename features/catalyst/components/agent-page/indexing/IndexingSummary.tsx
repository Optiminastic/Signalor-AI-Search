import { CircleAlert, CircleCheck, FileSearch, TrendingDown, TrendingUp } from 'lucide-react'

import { SECONDARY_BUTTON } from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { Donut } from '@/features/catalyst/components/agent-page/charts/Donut'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import {
  changeFigure,
  fixableCount,
  indexedShare,
  indexSplit,
} from '@/features/catalyst/components/agent-page/indexing/indexing-model'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { IndexingReport } from '@/lib/api/agent-mode-indexing'

interface IndexingSummaryProps {
  report: IndexingReport
  checking: boolean
  onCheckNow: () => void
}

const MUTED = 'text-[12px] text-[var(--cat-ink-3)]'

function checkedLabel(report: IndexingReport): string {
  if (report.status === 'checking') return 'Checking every page now…'
  if (!report.checkedAt) return 'Not checked yet'
  const when = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
    new Date(report.checkedAt),
  )
  return `Checked ${when} · next check in a week`
}

function notIndexedNote(report: IndexingReport): string {
  if (report.notIndexed === 0) return 'every page is in'
  const fixable = fixableCount(report.reasons)
  return fixable > 0 ? `${String(fixable)} fixable on your site` : 'Google decides on these'
}

/** The four headline figures of the last check, each in its own colour. */
function Tiles({ report }: { report: IndexingReport }): JSX.Element {
  const change = changeFigure(report.indexedChange)
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <StatTile
        {...{ label: 'Pages checked', value: String(report.checked), icon: FileSearch }}
        color={BLUE}
        note="from your sitemap"
      />
      <StatTile
        {...{ label: 'On Google', value: String(report.indexed), icon: CircleCheck, color: GREEN }}
        note={`of ${String(report.checked)} pages`}
      />
      <StatTile
        {...{ label: 'Not on Google', value: String(report.notIndexed), icon: CircleAlert }}
        color={YELLOW}
        note={notIndexedNote(report)}
      />
      <StatTile
        {...{ label: 'Change', value: change.value, note: change.note }}
        icon={change.fell ? TrendingDown : TrendingUp}
        color={change.fell ? NEG : PURPLE}
      />
    </div>
  )
}

/** The share of checked pages on Google, as a ring with its key. */
function ShareChart({ report }: { report: IndexingReport }): JSX.Element {
  if (report.checked === 0) {
    return <p className={MUTED}>The last check found no pages in your sitemap.</p>
  }
  const slices = indexSplit(report)
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <Donut slices={slices} value={`${String(indexedShare(report))}%`} caption="on Google" />
      <div className="min-w-40 flex-1">
        <Legend slices={slices} />
      </div>
    </div>
  )
}

/** The last check at a glance: its figures, the share of pages on Google, and Check now. */
export function IndexingSummary({
  report,
  checking,
  onCheckNow,
}: IndexingSummaryProps): JSX.Element {
  const busy = checking || report.status === 'checking'
  const checkNow = (
    <button type="button" disabled={busy} onClick={onCheckNow} className={SECONDARY_BUTTON}>
      {busy ? 'Checking…' : 'Check now'}
    </button>
  )
  return (
    <div className="flex flex-col gap-2">
      <Tiles report={report} />
      <ChartCard title="Pages on Google" note={checkedLabel(report)} aside={checkNow}>
        <ShareChart report={report} />
        {report.property && (
          <p className={`mt-4 ${MUTED}`}>Search Console property: {report.property}</p>
        )}
      </ChartCard>
    </div>
  )
}

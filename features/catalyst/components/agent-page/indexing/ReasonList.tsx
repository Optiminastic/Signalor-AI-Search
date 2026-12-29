import { SECTION_TITLE } from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { total, type Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import {
  fixableCount,
  reasonSplit,
} from '@/features/catalyst/components/agent-page/indexing/indexing-model'
import type { IndexingReason } from '@/lib/api/agent-mode-indexing'

interface ReasonListProps {
  reasons: IndexingReason[]
}

const TAG = 'rounded-sm px-1.5 text-[10.5px] leading-[16px] font-semibold'

function WhoActs({ fixable }: { fixable: boolean }): JSX.Element {
  return fixable ? (
    <span className={`${TAG} text-primary-ink bg-[#e04a3d]/10`}>Fixable on your site</span>
  ) : (
    <span className={`${TAG} bg-[var(--cat-hover)] text-[var(--cat-ink-2)]`}>Google decides</span>
  )
}

interface ReasonItemProps {
  reason: IndexingReason
  /** The reason's colour in the chart above. */
  color: string
}

function ReasonItem({ reason, color }: ReasonItemProps): JSX.Element {
  const more = reason.count - reason.urls.length
  return (
    <li className="flex flex-col gap-1 rounded-lg border border-[var(--cat-border)] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-sm"
            style={{ background: color }}
          />
          <span className="text-[13px] font-medium text-[var(--cat-ink)]">{reason.label}</span>
        </span>
        <span className="flex items-center gap-2">
          <WhoActs fixable={reason.fixable} />
          <span className="text-[13px] font-semibold text-[var(--cat-ink)] tabular-nums">
            {reason.count}
          </span>
        </span>
      </div>
      <p className="text-[12px] text-[var(--cat-ink-2)]">{reason.explanation}</p>
      <ul className="text-[11.5px] text-[var(--cat-ink-3)]">
        {reason.urls.map(url => (
          <li key={url} className="truncate">
            {url}
          </li>
        ))}
        {more > 0 && <li>and {more} more</li>}
      </ul>
    </li>
  )
}

interface ReasonChartProps {
  slices: Slice[]
  fixable: number
}

/** The pages that are not on Google as one tick meter, coloured by Google's reason. */
function ReasonChart({ slices, fixable }: ReasonChartProps): JSX.Element {
  const aside = (
    <p className="shrink-0 text-[13px] text-[var(--cat-ink-2)]">
      <span className="text-[22px] font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {fixable}
      </span>{' '}
      of {total(slices)} fixable
    </p>
  )
  return (
    <ChartCard title="Pages by reason" note="What Google said about each page" aside={aside}>
      <SplitTicks slices={slices} />
      <div className="mt-4">
        <Legend slices={slices} columns={2} />
      </div>
    </ChartCard>
  )
}

/** Pages Google hasn't indexed, grouped by Google's reason, in plain words. */
export function ReasonList({ reasons }: ReasonListProps): JSX.Element | null {
  if (reasons.length === 0) return null
  const slices = reasonSplit(reasons)
  const colorOf = new Map(slices.map(slice => [slice.key, slice.color]))
  return (
    <section className="flex flex-col gap-2">
      <h3 className={SECTION_TITLE}>Why some pages are not on Google</h3>
      {total(slices) > 0 && <ReasonChart slices={slices} fixable={fixableCount(reasons)} />}
      <ul className="flex flex-col gap-2">
        {reasons.map(reason => (
          <ReasonItem
            key={reason.key}
            reason={reason}
            color={colorOf.get(reason.key) ?? 'var(--cat-ink-3)'}
          />
        ))}
      </ul>
    </section>
  )
}

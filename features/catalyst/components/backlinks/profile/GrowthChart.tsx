'use client'

import { useState } from 'react'

import { BLUE } from '@/features/catalyst/constants'
import type { BacklinkHistoryRow } from '@/lib/api/backlinkProfile'

import { MonthAxis } from './MonthAxis'
import { compactCount, formatCount, monthYear } from './profile-format'
import { Segmented } from './Segmented'

type Metric = 'referring_domains' | 'backlinks' | 'authority'

const METRICS: { value: Metric; label: string }[] = [
  { value: 'referring_domains', label: 'Referring domains' },
  { value: 'backlinks', label: 'Backlinks' },
  { value: 'authority', label: 'Authority' },
]

function GrowthBars({
  history,
  metric,
}: {
  history: BacklinkHistoryRow[]
  metric: Metric
}): JSX.Element {
  const max = Math.max(1, ...history.map(h => h[metric]))
  return (
    <div
      className="flex h-[200px] items-end gap-1.5 sm:gap-2"
      role="img"
      aria-label="Monthly growth"
    >
      {history.map(h => (
        <div
          key={h.month}
          className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
          title={`${monthYear(h.month)}: ${formatCount(h[metric])}`}
        >
          <span className="mb-1 hidden text-[11px] text-[var(--cat-ink-2)] tabular-nums sm:block">
            {compactCount(h[metric])}
          </span>
          <div
            className="w-full max-w-[44px] rounded-t-[4px] transition-opacity group-hover:opacity-80"
            style={{ height: `${Math.max((h[metric] / max) * 82, 1)}%`, background: BLUE }}
          />
        </div>
      ))}
    </div>
  )
}

/** Monthly totals as bars, one hue, each labelled; hover names the month and exact value. */
export function GrowthChart({ history }: { history: BacklinkHistoryRow[] }): JSX.Element {
  const [metric, setMetric] = useState<Metric>('referring_domains')
  const first = history[0]
  const last = history[history.length - 1]
  const range = first && last ? `${monthYear(first.month)} – ${monthYear(last.month)}` : ''

  return (
    <div className="flex min-w-0 flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Growth</h3>
          <span className="text-[12px] text-[var(--cat-ink-3)]">{range}</span>
        </div>
        <Segmented label="Growth metric" options={METRICS} value={metric} onChange={setMetric} />
      </div>
      <GrowthBars history={history} metric={metric} />
      <div className="border-t border-[var(--cat-border)]">
        <MonthAxis history={history} gap="gap-1.5 sm:gap-2" />
      </div>
    </div>
  )
}

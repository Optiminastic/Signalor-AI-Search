'use client'

import { useState } from 'react'

import { LayeredChart } from '@/features/catalyst/components/layered-chart/LayeredChart'
import { SeriesTicks } from '@/features/catalyst/components/layered-chart/SeriesTicks'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { ChangeNote } from '@/features/catalyst/components/prompt-tracker/ChangeNote'
import type { ListChange, ListPoint } from '@/features/catalyst/prompt-list-trend'
import { useShownKeys } from '@/hooks/useShownKeys'

const LINES = [
  {
    key: 'mentions',
    name: 'Mentions',
    color: '#e04a3d',
    isBrand: true,
    hint: 'AI responses that name your brand.',
  },
  {
    key: 'citations',
    name: 'Citations',
    color: '#2a78d6',
    isBrand: false,
    hint: 'AI responses that link to a page on your website.',
  },
] as const

function answersNote(point: ListPoint | undefined): string {
  const answers = point?.answers.length ?? 0
  return `Across ${answers} ${answers === 1 ? 'response' : 'responses'}`
}

interface PromptTrendPanelProps {
  trend: ListPoint[]
  change: ListChange | null
}

/** Answers that name you and answers that link to your site, check by check. */
export function PromptTrendPanel({ trend, change }: PromptTrendPanelProps): JSX.Element {
  const [shown, onToggle] = useShownKeys(LINES.map(l => l.key))
  const [index, onHover] = useState<number | null>(null)
  const now = trend[trend.length - 1]
  const ticks = LINES.map(l => ({
    ...l,
    value: `${now?.[l.key] ?? 0}`,
    on: shown.has(l.key),
    extra: (
      <>
        <InfoTip text={l.hint} align={l.key === 'citations' ? 'end' : 'center'} />
        {change && <ChangeNote value={change[l.key]} />}
      </>
    ),
  }))
  // A chart would only show two lines at zero.
  const empty = trend.every(p => p.mentions === 0 && p.citations === 0)
  return (
    <>
      <SeriesTicks label="Lines on the chart" ticks={ticks} onToggle={onToggle} />
      {empty ? (
        <p className="flex min-h-[130px] items-center justify-center px-4 text-center text-[13px] text-[var(--cat-ink-3)]">
          No AI response has named you or linked to your site yet. The lines start when one does.
        </p>
      ) : (
        <div className="mt-3">
          <LayeredChart
            title="Mentions and citations"
            times={trend.map(p => p.time)}
            series={LINES.filter(l => shown.has(l.key)).map(l => ({
              ...l,
              values: trend.map(p => p[l.key]),
            }))}
            hover={{ index, onHover }}
            footer={i => answersNote(trend[i])}
          />
        </div>
      )}
    </>
  )
}

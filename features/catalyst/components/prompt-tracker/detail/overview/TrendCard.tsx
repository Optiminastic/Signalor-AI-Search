'use client'

import { useState } from 'react'

import { Draw } from '@/features/catalyst/components/Draw'
import type { ChartHover } from '@/features/catalyst/components/layered-chart/chart-types'
import { LayeredChart } from '@/features/catalyst/components/layered-chart/LayeredChart'
import { SeriesTicks } from '@/features/catalyst/components/layered-chart/SeriesTicks'
import { TrendHeading } from '@/features/catalyst/components/prompt-tracker/detail/overview/TrendHeading'
import { YouBadge } from '@/features/catalyst/components/prompt-tracker/detail/overview/YouBadge'
import type { TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import { brandColor, trendHeadline, type TrendPoint } from '@/features/catalyst/prompt-trend'
import { useShownKeys } from '@/hooks/useShownKeys'

/** Brands charted at first; the rest can be ticked on. */
const FIRST_SHOWN = 5

interface TrendCardProps {
  brands: TrackedBrand[]
  points: TrendPoint[]
  headline: { avgPosition: number | null; shareOfVoice: number }
  onPickDay: (key: string) => void
}

function Headline({ avgPosition, shareOfVoice }: TrendCardProps['headline']): JSX.Element {
  return (
    <p className="flex items-center gap-6 text-[12.5px] text-[var(--cat-ink-3)]">
      <span>
        Avg. position{' '}
        <b className="font-semibold text-[var(--cat-ink)] tabular-nums">
          {avgPosition === null ? '-' : `#${avgPosition}`}
        </b>
      </span>
      <span>
        Share of voice{' '}
        <b className="font-semibold text-[var(--cat-ink)] tabular-nums">{shareOfVoice}%</b>
      </span>
    </p>
  )
}

const CARD =
  'cat-card-edge min-w-0 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5'

const COUNTS = {
  mentions: { title: 'Brand mentions', noun: { one: 'time named', many: 'times named' } },
  citations: {
    title: 'Citations',
    noun: { one: 'link to your site', many: 'links to your site' },
  },
} as const

/** A brand's place in the list, as its key: two brands can share a name. */
const keyOf = (index: number): string => `${index}`

interface CountCardProps extends Pick<TrendCardProps, 'brands' | 'points'> {
  count: keyof typeof COUNTS
  shown: Set<string>
  onToggle: (key: string) => void
  hover: ChartHover
}

function answersNote(point: TrendPoint | undefined): string {
  const answers = point?.answers.length ?? 0
  return `Across ${answers} ${answers === 1 ? 'response' : 'responses'}`
}

/** One count by day: your number, a tick box per brand, and the lines. */
function CountCard(props: CountCardProps): JSX.Element {
  const { count, brands, points, shown, onToggle, hover } = props
  const { title, noun } = COUNTS[count]
  const series = brands.map((b, i) => ({
    key: keyOf(i),
    name: b.name,
    color: brandColor(i),
    isBrand: b.isBrand,
    values: points.map(p => p[count][i] ?? 0),
  }))
  return (
    <section className={CARD}>
      <TrendHeading title={title} noun={noun} headline={trendHeadline(points, brands, count)} />
      <div className="my-3">
        <SeriesTicks
          label={`Brands on the ${title} chart`}
          onToggle={onToggle}
          ticks={series.map(s => ({
            ...s,
            value: `${s.values[s.values.length - 1] ?? 0}`,
            on: shown.has(s.key),
            extra: s.isBrand ? <YouBadge /> : undefined,
          }))}
        />
      </div>
      <LayeredChart
        title={title}
        times={points.map(p => p.time)}
        series={series.filter(s => shown.has(s.key))}
        hover={hover}
        footer={i => answersNote(points[i])}
      />
    </section>
  )
}

/** Mentions and citations side by side on the same dates: one hover, and one tick, does both. */
export function TrendCard({ brands, points, headline, onPickDay }: TrendCardProps): JSX.Element {
  const [shown, onToggle] = useShownKeys(brands.slice(0, FIRST_SHOWN).map((_, i) => keyOf(i)))
  const [index, onHover] = useState<number | null>(null)
  const hover = { index, onHover, onPick: (i: number) => onPickDay(points[i]?.key ?? '') }
  const shared = { brands, points, shown, onToggle, hover }
  return (
    <>
      <div className="@container">
        <Draw name="trend" className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-2">
          <CountCard count="mentions" {...shared} />
          <CountCard count="citations" {...shared} />
        </Draw>
      </div>
      <Headline {...headline} />
    </>
  )
}

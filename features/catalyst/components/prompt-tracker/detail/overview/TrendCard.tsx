'use client'

import { useState } from 'react'

import { BrandToggles } from '@/features/catalyst/components/prompt-tracker/detail/overview/BrandToggles'
import {
  BrandTrendChart,
  type ChartSeries,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/BrandTrendChart'
import type { TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import { brandColor, type TrendPoint } from '@/features/catalyst/prompt-trend'

/** Brands charted at first; the rest can be ticked on. */
const FIRST_SHOWN = 5

interface TrendCardProps {
  brands: TrackedBrand[]
  points: TrendPoint[]
  headline: { avgPosition: number | null; shareOfVoice: number }
  onPickDay: (key: string) => void
}

function seriesFor(
  brands: TrackedBrand[],
  shown: Set<number>,
  read: (i: number) => number[],
): ChartSeries[] {
  return brands
    .map((b, i) => ({ name: b.name, color: brandColor(i), isBrand: b.isBrand, values: read(i) }))
    .filter((_, i) => shown.has(i))
}

function Headline({ avgPosition, shareOfVoice }: TrendCardProps['headline']): JSX.Element {
  return (
    <p className="flex items-center gap-6 text-[13.5px] text-[var(--cat-ink-3)]">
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

function useShown(): [Set<number>, (i: number) => void] {
  const [shown, setShown] = useState<Set<number>>(
    () => new Set(Array.from({ length: FIRST_SHOWN }, (_, i) => i)),
  )
  const toggle = (i: number): void =>
    setShown(cur => {
      const next = new Set(cur)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  return [shown, toggle]
}

/** Brand chips on top, then mentions and citations by day on the same dates. */
export function TrendCard({ brands, points, headline, onPickDay }: TrendCardProps): JSX.Element {
  const [shown, toggle] = useShown()
  const [hovered, setHovered] = useState<number | null>(null)
  const hover = {
    index: hovered,
    onHover: setHovered,
    onPick: (i: number) => onPickDay(points[i]?.key ?? ''),
  }
  const mentions = seriesFor(brands, shown, i => points.map(p => p.mentions[i] ?? 0))
  const citations = seriesFor(brands, shown, i => points.map(p => p.citations[i] ?? 0))
  return (
    <section className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <BrandToggles brands={brands} shown={shown} onToggle={toggle} />
        <Headline {...headline} />
      </div>
      {mentions.length === 0 ? (
        <p className="py-16 text-center text-[13px] text-[var(--cat-ink-3)]">
          Tick a brand above to chart it.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          <BrandTrendChart title="Brand mentions" points={points} series={mentions} hover={hover} />
          <div className="border-t border-[var(--cat-border)] pt-6">
            <BrandTrendChart title="Citations" points={points} series={citations} hover={hover} />
          </div>
        </div>
      )}
    </section>
  )
}

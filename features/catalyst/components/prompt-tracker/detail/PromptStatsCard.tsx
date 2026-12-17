'use client'

import { RangeTabs } from '@/features/catalyst/components/prompt-tracker/detail/RangeTabs'
import type { DateFilter } from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { BrandRate } from '@/features/catalyst/prompt-answer-brands'
import type { BrandStanding, PromptTotals } from '@/features/catalyst/prompt-detail-analytics'

function Metric({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}): JSX.Element {
  return (
    <div>
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">{label}</p>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="text-[28px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {value}
        </span>
        {hint && <span className="text-[13px] text-[var(--cat-ink-3)]">{hint}</span>}
      </p>
    </div>
  )
}

export function YouBadge(): JSX.Element {
  return (
    <span className="rounded-full bg-[rgba(47,190,126,0.12)] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#1e8a5c]">
      You
    </span>
  )
}

export function BrandName({
  name,
  domain,
  isBrand,
  muted = false,
}: {
  name: string
  domain: string
  isBrand: boolean
  muted?: boolean
}): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <SiteFavicon domain={domain} size={18} title={domain} />
      <span className={`truncate ${muted ? 'text-[var(--cat-ink-3)]' : 'text-[var(--cat-ink)]'}`}>
        {name}
      </span>
      {isBrand && <YouBadge />}
    </span>
  )
}

function BrandsTable({ rates }: { rates: BrandRate[] }): JSX.Element {
  if (rates.length === 0) {
    return (
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">
        Add competitors to compare brands here.
      </p>
    )
  }
  return (
    <table className="w-full text-left text-[13.5px]">
      <thead>
        <tr className="text-[12px] text-[var(--cat-ink-3)]">
          <th className="pb-2.5 font-normal">Brand</th>
          <th className="w-28 pb-2.5 text-right font-normal">Mentioned in</th>
          <th className="w-24 pb-2.5 text-right font-normal">Cited in</th>
        </tr>
      </thead>
      <tbody>
        {rates.map(rate => (
          <tr key={`${rate.name}-${rate.domain}`} className="border-t border-[var(--cat-border)]">
            <td className="py-3 pr-3">
              <BrandName name={rate.name} domain={rate.domain} isBrand={rate.isBrand} />
            </td>
            <td className="py-3 text-right text-[var(--cat-ink)] tabular-nums">
              {rate.mentionedPct}%
            </td>
            <td className="py-3 text-right text-[var(--cat-ink)] tabular-nums">{rate.citedPct}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

interface MetricsProps {
  standing: BrandStanding
  totals: PromptTotals
}

function Metrics({ standing, totals }: MetricsProps): JSX.Element {
  const answers = standing.answers
  const mentioned = Math.round((standing.mentionedPct / 100) * answers)
  const cited = Math.round((standing.citedPct / 100) * answers)
  const plural = answers === 1 ? 'answer' : 'answers'
  return (
    <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-8">
      <Metric
        label="Mentioned"
        value={`${standing.mentionedPct}%`}
        hint={`in ${mentioned} of ${answers} ${plural}`}
      />
      <Metric
        label="Cited"
        value={`${standing.citedPct}%`}
        hint={`in ${cited} of ${answers} ${plural}`}
      />
      <Metric
        label="Avg. position"
        value={totals.avgPosition === null ? '-' : `#${totals.avgPosition}`}
      />
      <Metric label="Share of voice" value={`${standing.shareOfVoice}%`} hint="of brand mentions" />
    </div>
  )
}

interface PromptStatsCardProps {
  standing: BrandStanding
  totals: PromptTotals
  rates: BrandRate[]
  filter: DateFilter
  onFilterChange: (filter: DateFilter) => void
}

/** Range tabs and your headline numbers on the left, every tracked brand on the right. */
export function PromptStatsCard({
  standing,
  totals,
  rates,
  filter,
  onFilterChange,
}: PromptStatsCardProps): JSX.Element {
  return (
    <section className="cat-card-edge grid grid-cols-1 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] lg:grid-cols-2">
      <div className="p-6">
        <RangeTabs filter={filter} onChange={onFilterChange} />
        <Metrics standing={standing} totals={totals} />
      </div>
      <div className="border-t border-[var(--cat-border)] p-6 lg:border-t-0 lg:border-l">
        <h3 className="mb-3 text-[14px] font-semibold text-[var(--cat-ink)]">Brands</h3>
        <BrandsTable rates={rates} />
      </div>
    </section>
  )
}

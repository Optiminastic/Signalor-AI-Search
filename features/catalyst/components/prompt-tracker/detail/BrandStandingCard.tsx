'use client'

import { EmptyNote, RateBar } from '@/features/catalyst/components/prompt-tracker/detail/DetailBits'
import { BRAND, GREEN } from '@/features/catalyst/constants'
import type {
  BrandStanding,
  BrandStandingRow,
  PromptTotals,
} from '@/features/catalyst/prompt-detail-analytics'

function Metric({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint: string
}): JSX.Element {
  return (
    <div>
      <p className="text-[12px] text-[var(--cat-ink-3)]">{label}</p>
      <p className="mt-1 text-[26px] leading-none font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 text-[11px] text-[var(--cat-ink-3)]">{hint}</p>
    </div>
  )
}

function BrandRow({ row, answers }: { row: BrandStandingRow; answers: number }): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-border)]">
      <td className="py-2.5 pr-3">
        <span className="flex items-center gap-2">
          <span className="truncate text-[var(--cat-ink)]">{row.domain}</span>
          {row.isBrand && (
            <span className="rounded-full bg-[rgba(47,190,126,0.12)] px-1.5 py-0.5 text-[10px] font-semibold text-[#1e8a5c]">
              You
            </span>
          )}
        </span>
      </td>
      <td className="py-2.5 pr-3">
        <span className="flex items-center gap-2">
          <span className="w-9 text-[12px] text-[var(--cat-ink-2)] tabular-nums">
            {row.citedPct}%
          </span>
          <span className="flex-1">
            <RateBar value={row.citedPct} color={row.isBrand ? GREEN : BRAND} />
          </span>
        </span>
      </td>
      <td className="py-2.5 text-right text-[12px] text-[var(--cat-ink-3)] tabular-nums">
        {row.answers} of {answers}
      </td>
    </tr>
  )
}

function BrandsTable({ standing }: { standing: BrandStanding }): JSX.Element {
  if (standing.rows.length === 0) {
    return <EmptyNote>No brands were sourced in these answers yet.</EmptyNote>
  }
  return (
    <table className="w-full text-left text-[13px]">
      <thead>
        <tr className="text-[11px] text-[var(--cat-ink-3)]">
          <th className="pb-2 font-medium">Brand</th>
          <th className="w-40 pb-2 font-medium">Cited in</th>
          <th className="w-24 pb-2 text-right font-medium">Answers</th>
        </tr>
      </thead>
      <tbody>
        {standing.rows.map(row => (
          <BrandRow key={row.domain} row={row} answers={standing.answers} />
        ))}
      </tbody>
    </table>
  )
}

interface BrandStandingCardProps {
  standing: BrandStanding
  totals: PromptTotals
}

/** Headline numbers on the left, the brand-vs-competitor table on the right. */
export function BrandStandingCard({ standing, totals }: BrandStandingCardProps): JSX.Element {
  const mentionedCount = Math.round((standing.mentionedPct / 100) * standing.answers)
  const citedCount = Math.round((standing.citedPct / 100) * standing.answers)
  return (
    <section className="cat-card-edge grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="grid grid-cols-2 content-start gap-x-6 gap-y-7 p-5">
        <Metric
          label="Mentioned"
          value={`${standing.mentionedPct}%`}
          hint={`in ${mentionedCount} of ${standing.answers} answers`}
        />
        <Metric
          label="Cited"
          value={`${standing.citedPct}%`}
          hint={`in ${citedCount} of ${standing.answers} answers`}
        />
        <Metric
          label="Avg. position"
          value={totals.avgPosition === null ? '-' : `#${totals.avgPosition}`}
          hint="when ranked in a list"
        />
        <Metric
          label="Share of voice"
          value={`${standing.shareOfVoice}%`}
          hint="of brand citations"
        />
      </div>
      <div className="border-t border-[var(--cat-border)] p-5 lg:border-t-0 lg:border-l">
        <h3 className="mb-3 text-[13px] font-semibold text-[var(--cat-ink)]">Brands</h3>
        <BrandsTable standing={standing} />
      </div>
    </section>
  )
}

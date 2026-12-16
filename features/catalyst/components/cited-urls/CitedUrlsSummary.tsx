import type { CitedUrls } from '@/lib/api/cited-urls'

interface CitedUrlsSummaryProps {
  summary: CitedUrls['summary']
}

interface StatProps {
  label: string
  value: number
  /** Share of all citations, whole percent. */
  pct?: number
}

const pct = (part: number, whole: number): number =>
  whole > 0 ? Math.round((part / whole) * 100) : 0

function Stat({ label, value, pct: share }: StatProps): JSX.Element {
  return (
    <div className="min-w-0 rounded-xl border border-[var(--cat-card-border)] px-3 py-2.5">
      <p className="text-[11.5px] text-[var(--cat-ink-3)]">{label}</p>
      <p className="mt-0.5 text-[18px] font-semibold text-[var(--cat-ink)] tabular-nums">
        {value.toLocaleString('en-US')}
        {share !== undefined && (
          <span className="ml-1 text-[12px] font-normal text-[var(--cat-ink-3)]">({share}%)</span>
        )}
      </p>
    </div>
  )
}

/**
 * All citations in the period, split by whose page was cited. The three parts add
 * up to the total, so the numbers here and on Trends can't disagree.
 */
export function CitedUrlsSummary({ summary: s }: CitedUrlsSummaryProps): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
      <Stat label={`Citations · ${s.urls} pages`} value={s.citations} />
      <Stat label="Your site" value={s.owned} pct={pct(s.owned, s.citations)} />
      <Stat label="Competitors' sites" value={s.competitor} pct={pct(s.competitor, s.citations)} />
      <Stat label="Other sites" value={s.third_party} pct={pct(s.third_party, s.citations)} />
    </div>
  )
}

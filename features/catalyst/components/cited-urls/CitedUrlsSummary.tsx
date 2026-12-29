import type { CitedUrls } from '@/lib/api/cited-urls'

interface CitedUrlsSummaryProps {
  summary: CitedUrls['summary']
}

interface StatProps {
  label: string
  value: number
  /** Share of all citations, to one decimal like the Overview's citation share. */
  pct?: number
}

const pct = (part: number, whole: number): number =>
  whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0

const pages = (n: number): string => `${n.toLocaleString('en-US')} ${n === 1 ? 'page' : 'pages'}`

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
 * All citations in the period, split by whose page was cited; each card also says
 * how many pages those citations land on. The three parts add up to the total.
 */
export function CitedUrlsSummary({ summary: s }: CitedUrlsSummaryProps): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
      <Stat label={`Citations · ${pages(s.urls)}`} value={s.citations} />
      <Stat
        label={`Your site · ${pages(s.pages.owned)}`}
        value={s.owned}
        pct={pct(s.owned, s.citations)}
      />
      <Stat
        label={`Competitors' sites · ${pages(s.pages.competitor)}`}
        value={s.competitor}
        pct={pct(s.competitor, s.citations)}
      />
      <Stat
        label={`Other sites · ${pages(s.pages.third_party)}`}
        value={s.third_party}
        pct={pct(s.third_party, s.citations)}
      />
    </div>
  )
}

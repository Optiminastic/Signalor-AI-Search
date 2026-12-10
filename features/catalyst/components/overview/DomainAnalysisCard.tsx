import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import { CategoryBubbles } from '@/features/catalyst/components/overview/CategoryBubbles'
import { CategoryList, LISTED } from '@/features/catalyst/components/overview/CategoryList'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { DOMAIN_CATEGORIES, type DomainAnalysis } from '@/features/catalyst/domain-categories'
import { Loader2 } from '@/lib/icons'

const HELP =
  'The sites cited in AI answers that name you, grouped by what kind of site they are. Each site is read from its homepage and classified by AI once, then kept.'

export interface DomainAnalysisView {
  data: DomainAnalysis
  isLoading: boolean
  isError: boolean
}

/** A small live status while some cited sites are still being read and classified. */
export function ClassifyingChip({ count }: { count: number }): JSX.Element {
  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--cat-card-border)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--cat-ink-2)]"
    >
      <Loader2 size={12} strokeWidth={2.4} className="animate-spin text-[var(--cat-ink-3)]" />
      Classifying {count} {count === 1 ? 'site' : 'sites'}
    </span>
  )
}

function Header({ data }: { data: DomainAnalysis }): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2
          id="overview-domains-heading"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Domain analysis
          <InfoTip text={HELP} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          What kind of sites are cited in AI answers that name you
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        {data.pending > 0 && <ClassifyingChip count={data.pending} />}
        {data.categories.length > 0 && (
          <span className="rounded-md bg-[var(--cat-hover)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--cat-ink-2)]">
            <span className="font-semibold text-[var(--cat-ink)]">{data.categories.length}</span>{' '}
            categories · {data.domainCount} sites
          </span>
        )}
      </div>
    </div>
  )
}

const STRIP_LOGOS = 5
const LOGO = 22

/** The most-cited sites' logos, how many more, and the totals; plus categories not listed. */
function Footer({ data }: { data: DomainAnalysis }): JSX.Element {
  const sites = data.categories.flatMap(c => c.domains).sort((a, b) => b.citations - a.citations)
  const rest = data.categories.slice(LISTED)
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-[var(--cat-card-border)] px-3 py-2.5 text-[12.5px] text-[var(--cat-ink-3)]">
      <span className="flex -space-x-2">
        {sites.slice(0, STRIP_LOGOS).map(d => (
          <span
            key={d.domain}
            title={d.domain}
            className="rounded-full bg-[var(--cat-card)] p-0.5 ring-2 ring-[var(--cat-card)]"
          >
            <BrandFavicon domain={d.domain} name={d.domain} color="#a1a1aa" size={LOGO} />
          </span>
        ))}
      </span>
      {sites.length > STRIP_LOGOS && (
        <span className="rounded-full bg-[var(--cat-hover)] px-2 py-0.5 text-[11.5px] font-semibold text-[var(--cat-ink)] tabular-nums">
          +{sites.length - STRIP_LOGOS}
        </span>
      )}
      <span>
        <span className="font-semibold text-[var(--cat-ink)]">{data.domainCount} sites</span> cite
        you across {data.categories.length} categories
        {rest.length > 0 && (
          <> · also {rest.map(r => DOMAIN_CATEGORIES[r.category].label).join(', ')}</>
        )}
      </span>
    </div>
  )
}

/** What kind of sites cite you: overlapping category bubbles, their numbers, and the sites behind them. */
export function DomainAnalysisCard({ view }: { view: DomainAnalysisView }): JSX.Element {
  const { data } = view
  return (
    <section
      aria-labelledby="overview-domains-heading"
      className="@container flex min-w-0 flex-col gap-5 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Header data={data} />
      <DataState
        isLoading={view.isLoading}
        isError={view.isError}
        isEmpty={data.categories.length === 0 && data.pending === 0}
        emptyTitle="No cited sites yet"
        emptyHint="Sites appear once AI names you in an answer and cites its sources."
      >
        <div className="flex flex-col items-stretch gap-5 @[600px]:flex-row @[600px]:items-center">
          <CategoryBubbles rows={data.categories} />
          <CategoryList rows={data.categories} />
        </div>
        <Footer data={data} />
      </DataState>
    </section>
  )
}

import { DataState } from '@/features/catalyst/components/DataState'
import {
  CATEGORY_ROWS,
  DomainCategoryTable,
} from '@/features/catalyst/components/overview/DomainCategoryTable'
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
function ClassifyingChip({ count }: { count: number }): JSX.Element {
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

/** Categories past the table's rows, in one line. */
function Footer({ data }: { data: DomainAnalysis }): JSX.Element | null {
  const rest = data.categories.slice(CATEGORY_ROWS)
  if (rest.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--cat-card-border)] pt-3 text-[12px] text-[var(--cat-ink-3)]">
      <span>
        +{rest.length} more:{' '}
        {rest.map(r => `${DOMAIN_CATEGORIES[r.category].label} ${r.share}%`).join(', ')}
      </span>
    </div>
  )
}

/** What kind of sites cite you: a row per category with its share, sites, citations and top sites. */
export function DomainAnalysisCard({ view }: { view: DomainAnalysisView }): JSX.Element {
  const { data } = view
  return (
    <section
      aria-labelledby="overview-domains-heading"
      className="flex min-w-0 flex-col gap-5 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Header data={data} />
      <DataState
        isLoading={view.isLoading}
        isError={view.isError}
        isEmpty={data.categories.length === 0 && data.pending === 0}
        emptyTitle="No cited sites yet"
        emptyHint="Sites appear once AI names you in an answer and cites its sources."
      >
        <DomainCategoryTable rows={data.categories} />
        <Footer data={data} />
      </DataState>
    </section>
  )
}

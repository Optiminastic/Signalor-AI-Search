import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { overviewColor } from '@/features/catalyst/constants'
import {
  DOMAIN_CATEGORIES,
  type CategoryRow,
  type DomainAnalysis,
} from '@/features/catalyst/domain-categories'
import { Loader2 } from '@/lib/icons'

/** One hue: the rows are labelled, so the meter only shows how much. */
const METER = overviewColor(0)
const TICKS = 24
const LOGOS = 3
const LOGO = 18
const HELP =
  'The sites cited in AI answers that name you, grouped by what kind of site they are. Each site is read from its homepage and classified by AI once, then kept.'

export interface DomainAnalysisView {
  data: DomainAnalysis
  isLoading: boolean
  isError: boolean
}

/** Distinct domains and categories. */
function Totals({ data }: { data: DomainAnalysis }): JSX.Element {
  return (
    <dl className="grid grid-cols-2 gap-3 border-t border-[var(--cat-card-border)] pt-3">
      <div>
        <dd className="text-[18px] leading-none font-semibold text-[var(--cat-ink)] tabular-nums">
          {data.domainCount}
        </dd>
        <dt className="mt-1 text-[11.5px] text-[var(--cat-ink-3)]">Domains</dt>
      </div>
      <div>
        <dd className="text-[18px] leading-none font-semibold text-[var(--cat-ink)] tabular-nums">
          {data.categories.length}
        </dd>
        <dt className="mt-1 text-[11.5px] text-[var(--cat-ink-3)]">Categories</dt>
      </div>
    </dl>
  )
}

/** The headline: the category most of your citations come from, and the totals. */
function Summary({ data }: { data: DomainAnalysis }): JSX.Element {
  const lead = data.categories[0]
  const Icon = lead ? DOMAIN_CATEGORIES[lead.category].icon : null
  return (
    <div className="flex flex-col gap-4">
      {lead && Icon && (
        <div>
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--cat-hover)] text-[var(--cat-ink)]">
            <Icon size={20} strokeWidth={2} />
          </span>
          <p className="mt-3 text-[30px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
            {lead.share}%
          </p>
          <p className="mt-1.5 text-[12.5px] text-[var(--cat-ink-3)]">
            of the citations of you come from{' '}
            <span className="font-medium text-[var(--cat-ink)]">
              {DOMAIN_CATEGORIES[lead.category].label}
            </span>{' '}
            sites
          </p>
        </div>
      )}
      <Totals data={data} />
      {data.pending > 0 && (
        <p className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--cat-ink-3)]">
          <Loader2 size={12} className="animate-spin" />
          Classifying {data.pending} more {data.pending === 1 ? 'domain' : 'domains'}…
        </p>
      )}
    </div>
  )
}

function CategoryItem({ row, top }: { row: CategoryRow; top: number }): JSX.Element {
  const { label, icon: Icon } = DOMAIN_CATEGORIES[row.category]
  return (
    <li className="flex items-center gap-3 py-2 text-[13px]">
      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[var(--cat-hover)] text-[var(--cat-ink-2)]">
        <Icon size={14} strokeWidth={2} />
      </span>
      <span className="w-[110px] shrink-0 truncate font-medium text-[var(--cat-ink)]">{label}</span>
      <span className="hidden min-w-0 flex-1 @[520px]:block">
        <TickBar
          value={top > 0 ? Math.round((row.share / top) * 100) : 0}
          ticks={TICKS}
          showValue={false}
          color={METER}
        />
      </span>
      <span className="ml-auto flex shrink-0 -space-x-1.5 @[520px]:ml-0">
        {row.domains.slice(0, LOGOS).map(d => (
          <span
            key={d.domain}
            title={d.domain}
            className="rounded-full bg-[var(--cat-card)] p-0.5 ring-1 ring-[var(--cat-card-border)]"
          >
            <BrandFavicon domain={d.domain} name={d.domain} color={METER} size={LOGO} />
          </span>
        ))}
      </span>
      <span className="w-[70px] shrink-0 text-right text-[11.5px] text-[var(--cat-ink-3)] tabular-nums">
        {row.domains.length} {row.domains.length === 1 ? 'domain' : 'domains'}
      </span>
      <span className="w-[40px] shrink-0 text-right font-semibold text-[var(--cat-ink)] tabular-nums">
        {row.share}%
      </span>
    </li>
  )
}

/** What kind of sites cite you: the leading category, then every category with its top sites. */
export function DomainAnalysisCard({ view }: { view: DomainAnalysisView }): JSX.Element {
  const { data } = view
  const top = Math.max(0, ...data.categories.map(c => c.share))
  return (
    <section
      aria-labelledby="overview-domains-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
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
      <DataState
        isLoading={view.isLoading}
        isError={view.isError}
        isEmpty={data.categories.length === 0 && data.pending === 0}
        emptyTitle="No cited sites yet"
        emptyHint="Sites appear once AI names you in an answer and cites its sources."
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
          <Summary data={data} />
          <ol className="@container divide-y divide-[var(--cat-card-border)]">
            {data.categories.map(row => (
              <CategoryItem key={row.category} row={row} top={top} />
            ))}
          </ol>
        </div>
      </DataState>
    </section>
  )
}

import { Bone } from '@/features/catalyst/components/Bone'
import { DataState } from '@/features/catalyst/components/DataState'
import { CategoryDonut } from '@/features/catalyst/components/overview/CategoryDonut'
import { CategoryLegend } from '@/features/catalyst/components/overview/CategoryLegend'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { DomainsSkeleton } from '@/features/catalyst/components/overview/skeletons/DomainsSkeleton'
import { type DomainAnalysis } from '@/features/catalyst/domain-categories'
import { useReveal } from '@/hooks/useReveal'
import { Loader2 } from '@/lib/icons'

const HELP =
  'The sites cited in AI responses that name you, grouped by what kind of site they are. Brand: any company’s own site, yours included. Competitors: only the ones you track. Well-known sites come from a fixed list; AI labels the rest from their domain name.'

export interface DomainAnalysisView {
  data: DomainAnalysis
  /** True when no answer names the brand, so every answer's sites are shown. */
  fromAllAnswers?: boolean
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

function Header({ data, fromAllAnswers, isLoading }: DomainAnalysisView): JSX.Element {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div>
        <h2
          id="overview-domains-heading"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Domain analysis
          <InfoTip text={HELP} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          {fromAllAnswers
            ? 'No AI response names you yet, so these are the sites AI cites for your prompts'
            : 'What kind of sites are cited in AI responses that name you'}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        {isLoading && <Bone className="h-[21px] w-32 rounded-md" />}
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

/** What kind of sites cite you: a donut of citations by category, with each category's share. */
export function DomainAnalysisCard({ view }: { view: DomainAnalysisView }): JSX.Element {
  const { data } = view
  const reveal = useReveal<HTMLElement>('domains', !view.isLoading && data.categories.length > 0)
  return (
    <section
      {...reveal}
      aria-labelledby="overview-domains-heading"
      className="flex min-w-0 flex-col gap-5 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Header {...view} />
      <DataState
        isLoading={view.isLoading}
        skeleton={<DomainsSkeleton />}
        isError={view.isError}
        isEmpty={data.categories.length === 0 && data.pending === 0}
        emptyTitle="No cited sites yet"
        emptyHint="Sites appear once AI answers your prompts and cites its sources."
      >
        <div className="flex flex-col items-center gap-6">
          <CategoryDonut rows={data.categories} total={data.total} />
          <CategoryLegend rows={data.categories} />
        </div>
      </DataState>
    </section>
  )
}

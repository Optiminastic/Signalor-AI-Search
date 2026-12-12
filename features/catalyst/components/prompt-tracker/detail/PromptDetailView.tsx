'use client'

import { useParams } from 'next/navigation'
import { useMemo, useState } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import { DataState } from '@/features/catalyst/components/DataState'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { PromptActionTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptActionTab'
import {
  PromptDetailTabs,
  type PromptDetailTab,
} from '@/features/catalyst/components/prompt-tracker/detail/PromptDetailTabs'
import { PromptOverviewTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptOverviewTab'
import { PromptPerformanceTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptPerformanceTab'
import { DEFAULT_RANGE } from '@/features/catalyst/components/prompt-tracker/detail/RangeTabs'
import { CitedChip, PromptTag } from '@/features/catalyst/components/prompt-tracker/PromptChips'
import {
  matchesDateFilter,
  PromptDateFilter,
  type DateFilter,
} from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import {
  buildBrandStanding,
  buildCitationGroups,
  buildEngineStats,
  buildRuns,
  buildTotals,
  filterResults,
  type BrandStanding,
  type CitationGroup,
  type EngineStats,
  type PromptRun,
  type PromptTotals,
} from '@/features/catalyst/prompt-detail-analytics'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandPath } from '@/hooks/useBrandPath'
import { usePromptMutations } from '@/hooks/usePromptMutations'
import { usePrompts } from '@/hooks/usePrompts'
import { ChevronRight, Play } from '@/lib/icons'

interface DetailAnalytics {
  results: PromptEngineResult[]
  runs: PromptRun[]
  engines: EngineStats[]
  citations: CitationGroup[]
  totals: PromptTotals
  standing: BrandStanding
}

/** Where "Prompt Tracking" in the breadcrumb leads: the prompts tab of Visibility. */
const PROMPT_LIST_QUERY = '?tab=prompts'

function Breadcrumb({ prompt }: { prompt: string | undefined }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
      <TransitionLink
        href={`${brandPath('visibility')}${PROMPT_LIST_QUERY}`}
        className="shrink-0 text-[var(--cat-ink-3)] transition-colors hover:text-[var(--cat-ink)]"
      >
        Prompt Tracking
      </TransitionLink>
      <ChevronRight size={13} className="shrink-0 text-[var(--cat-ink-3)]" />
      <span className="truncate font-semibold text-[var(--cat-ink)]" title={prompt}>
        {prompt ?? 'Prompt'}
      </span>
    </nav>
  )
}

function PromptTags({ item }: { item: TrackedPrompt }): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <CitedChip cited={item.cited} />
      {item.intent && <PromptTag value={item.intent} />}
      {item.promptType && <PromptTag value={item.promptType} />}
      {item.isCustom && <PromptTag value="custom" />}
    </div>
  )
}

interface PromptDetailBodyProps {
  item: TrackedPrompt
  slug: string
  busy: boolean
  onRun: () => void
}

/** Everything the tabs chart, recomputed whenever the date filter changes.
 *  The API has no per-prompt date params, so filtering is client-side over the
 *  results already on the wire. */
function useDetailAnalytics(item: TrackedPrompt, filter: DateFilter): DetailAnalytics {
  return useMemo(() => {
    const results = filterResults(item, ts => matchesDateFilter(ts, filter))
    const runs = buildRuns(results)
    return {
      results,
      runs,
      engines: buildEngineStats(results),
      citations: buildCitationGroups(results),
      totals: buildTotals(runs, results),
      standing: buildBrandStanding(results),
    }
  }, [item, filter])
}

interface HeaderProps {
  item: TrackedPrompt
  /** The Overview tab has its own range tabs, so the header filter hides there. */
  showFilter: boolean
  filter: DateFilter
  onFilterChange: (filter: DateFilter) => void
  busy: boolean
  onRun: () => void
}

function DetailHeader({
  item,
  showFilter,
  filter,
  onFilterChange,
  busy,
  onRun,
}: HeaderProps): JSX.Element {
  return (
    // relative z-40 keeps the date filter's popover above the content below.
    <div className="cat-rise relative z-40 mb-4 flex flex-wrap items-center gap-3">
      <div className="min-w-0 flex-1">
        <Breadcrumb prompt={item.prompt} />
        <div className="mt-2.5">
          <PromptTags item={item} />
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2">
        {showFilter && <PromptDateFilter filter={filter} onChange={onFilterChange} />}
        <PrimaryButton icon={Play} onClick={onRun} disabled={busy}>
          {busy ? 'Running…' : 'Run now'}
        </PrimaryButton>
      </div>
    </div>
  )
}

interface TabBodyProps {
  tab: PromptDetailTab
  item: TrackedPrompt
  slug: string
  analytics: DetailAnalytics
  range: { filter: DateFilter; onChange: (filter: DateFilter) => void }
}

function TabBody({ tab, item, slug, analytics, range }: TabBodyProps): JSX.Element {
  if (tab === 'performance') {
    return (
      <PromptPerformanceTab
        engines={analytics.engines}
        runs={analytics.runs}
        citations={analytics.citations}
      />
    )
  }
  if (tab === 'action') {
    return <PromptActionTab item={item} slug={slug} results={analytics.results} />
  }
  return (
    <PromptOverviewTab
      item={item}
      slug={slug}
      results={analytics.results}
      totals={analytics.totals}
      standing={analytics.standing}
      filter={range.filter}
      onFilterChange={range.onChange}
    />
  )
}

interface PromptDetailBodyProps {
  item: TrackedPrompt
  slug: string
  busy: boolean
  onRun: () => void
}

function PromptDetailBody({ item, slug, busy, onRun }: PromptDetailBodyProps): JSX.Element {
  const [tab, setTab] = useState<PromptDetailTab>('overview')
  const [filter, setFilter] = useState<DateFilter>(DEFAULT_RANGE)
  const analytics = useDetailAnalytics(item, filter)
  const { results, runs } = analytics

  return (
    <div className="w-full">
      <DetailHeader
        item={item}
        showFilter={tab !== 'overview'}
        filter={filter}
        onFilterChange={setFilter}
        busy={busy}
        onRun={onRun}
      />
      <PromptDetailTabs active={tab} counts={{ action: results.length }} onChange={setTab} />
      <p className="py-3 text-[11px] text-[var(--cat-ink-3)] tabular-nums">
        {results.length} engine {results.length === 1 ? 'answer' : 'answers'} · {runs.length}{' '}
        {runs.length === 1 ? 'run' : 'runs'}
      </p>
      <TabBody
        tab={tab}
        item={item}
        slug={slug}
        analytics={analytics}
        range={{ filter, onChange: setFilter }}
      />
    </div>
  )
}

/** One tracked prompt on its own page, addressed by `/prompt-tracker/<promptId>`. */
export function PromptDetailView(): JSX.Element {
  const params = useParams()
  const promptId = Number(typeof params?.promptId === 'string' ? params.promptId : '')
  const { slug, isLoading: projectLoading } = useActiveProject()
  const { data, isLoading, isError } = usePrompts(slug)
  const { recheck, busyId } = usePromptMutations(slug)

  const item = data?.prompts.find(p => p.id === promptId)

  return (
    <DataState
      isLoading={projectLoading || isLoading}
      isError={isError}
      isEmpty={!slug || !item}
      emptyTitle="Prompt not found"
      emptyHint="It may have been removed. Head back to Prompt Tracking to pick another."
    >
      {item && slug && (
        <PromptDetailBody
          item={item}
          slug={slug}
          busy={busyId === item.id}
          onRun={() => recheck(item.id)}
        />
      )}
    </DataState>
  )
}

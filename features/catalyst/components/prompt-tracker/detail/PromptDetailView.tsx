'use client'

import { useParams } from 'next/navigation'
import { useMemo, useState } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import { DataState } from '@/features/catalyst/components/DataState'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type {
  AnswerRef,
  OpenAnswer,
} from '@/features/catalyst/components/prompt-tracker/detail/performance/open-answer'
import { PromptActionTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptActionTab'
import {
  PromptDetailTabs,
  type PromptDetailTab,
} from '@/features/catalyst/components/prompt-tracker/detail/PromptDetailTabs'
import { PromptOverviewTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptOverviewTab'
import { PromptPerformanceTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptPerformanceTab'
import { DEFAULT_RANGE } from '@/features/catalyst/components/prompt-tracker/detail/RangeTabs'
import type { RangeProps } from '@/features/catalyst/components/prompt-tracker/detail/RangeToolbar'
import { CitedChip, PromptTag } from '@/features/catalyst/components/prompt-tracker/PromptChips'
import {
  matchesDateFilter,
  PromptDateFilter,
  type DateFilter,
} from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import { PromptPageSkeleton } from '@/features/catalyst/components/skeletons/PromptPageSkeleton'
import {
  buildRuns,
  buildTotals,
  filterResults,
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
  runs: number
  totals: PromptTotals
}

/** Where "Prompt Tracking" in the breadcrumb leads: the prompts tab of Visibility. */
const PROMPT_LIST_QUERY = '?tab=prompts'

function Breadcrumb(): JSX.Element {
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
      <span className="text-[var(--cat-ink-3)]">Prompt</span>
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

function Counts({ answers, runs }: { answers: number; runs: number }): JSX.Element {
  return (
    <p className="py-2 text-[11px] text-[var(--cat-ink-3)] tabular-nums">
      {answers} engine {answers === 1 ? 'response' : 'responses'} · {runs}{' '}
      {runs === 1 ? 'run' : 'runs'}
    </p>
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
      runs: runs.length,
      totals: buildTotals(runs, results),
    }
  }, [item, filter])
}

interface HeaderProps {
  item: TrackedPrompt
  /** Overview and Performance have their own range tabs, so the header filter hides there. */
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
    <div className="cat-rise relative z-40 mb-1 flex flex-wrap items-center gap-3">
      <div className="min-w-0 flex-1">
        <Breadcrumb />
        <h1 className="mt-0.5 text-[19px] leading-snug font-semibold tracking-tight text-[var(--cat-ink)]">
          {item.prompt}
        </h1>
        <div className="mt-1">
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

interface TabBodyProps extends RangeProps {
  tab: PromptDetailTab
  item: TrackedPrompt
  slug: string
  analytics: DetailAnalytics
  /** The answer the Overview opens on. */
  focus: AnswerRef | null
  onOpenAnswer: OpenAnswer
}

function TabBody(props: TabBodyProps): JSX.Element {
  const { tab, item, slug, analytics } = props
  const range = { filter: props.filter, onFilterChange: props.onFilterChange }
  if (tab === 'performance') {
    return (
      <PromptPerformanceTab
        item={item}
        slug={slug}
        results={analytics.results}
        onOpenAnswer={props.onOpenAnswer}
        {...range}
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
      focus={props.focus}
      {...range}
    />
  )
}

function PromptDetailBody({ item, slug, busy, onRun }: PromptDetailBodyProps): JSX.Element {
  const [tab, setTab] = useState<PromptDetailTab>('overview')
  const [focus, setFocus] = useState<AnswerRef | null>(null)
  const [filter, setFilter] = useState<DateFilter>(DEFAULT_RANGE)
  const analytics = useDetailAnalytics(item, filter)
  const { results, runs } = analytics
  const show = (next: PromptDetailTab, answer: AnswerRef | null = null): void => {
    setFocus(answer)
    setTab(next)
  }

  return (
    <div className="w-full">
      <DetailHeader
        item={item}
        showFilter={tab === 'action'}
        filter={filter}
        onFilterChange={setFilter}
        busy={busy}
        onRun={onRun}
      />
      <PromptDetailTabs active={tab} counts={{}} onChange={next => show(next)} />
      {tab === 'action' ? <Counts answers={results.length} runs={runs} /> : <div className="h-3" />}
      <TabBody
        tab={tab}
        item={item}
        slug={slug}
        analytics={analytics}
        filter={filter}
        onFilterChange={setFilter}
        focus={focus}
        onOpenAnswer={answer => show('overview', answer)}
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
      skeleton={<PromptPageSkeleton />}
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

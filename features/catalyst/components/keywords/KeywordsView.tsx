'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { AnswersSkeleton } from '@/features/catalyst/components/skeletons/AnswersSkeleton'
import { useKeywordRanks } from '@/hooks/useKeywordRanks'

import { KeywordsSummary } from './KeywordsSummary'
import { KeywordsTable } from './KeywordsTable'
import { KeywordsToolbar } from './KeywordsToolbar'

function Empty(): JSX.Element {
  return (
    <section className={`${PLAN_CARD} p-6 text-center`}>
      <p className="text-[14px] font-semibold text-[var(--cat-ink)]">No keywords tracked yet</p>
      <p className="mt-1 text-[12.5px] text-[var(--cat-ink-3)]">
        Add the searches you want to rank for. We check where your site sits on Google every week.
      </p>
    </section>
  )
}

/** Signals > Keywords: the brand's Google position for each keyword it tracks. */
export function KeywordsView(): JSX.Element {
  const state = useKeywordRanks()
  const { data } = state
  return (
    <div className="flex flex-col gap-4 pb-6">
      <DataState
        isLoading={state.isLoading}
        skeleton={<AnswersSkeleton />}
        isError={state.isError}
        isEmpty={!data}
        emptyTitle="No keywords yet"
      >
        {data ? (
          <>
            <KeywordsToolbar
              checking={state.checking}
              error={state.error}
              onAdd={state.add}
              onRefresh={state.refresh}
            />
            <KeywordsSummary summary={data.summary} />
            {data.keywords.length ? (
              <KeywordsTable rows={data.keywords} onRemove={state.remove} />
            ) : (
              <Empty />
            )}
          </>
        ) : null}
      </DataState>
    </div>
  )
}

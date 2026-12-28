'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { AnswersSkeleton } from '@/features/catalyst/components/skeletons/AnswersSkeleton'
import { useAiMentions, type AiMentionsState } from '@/hooks/useAiMentions'
import type { AiMentions } from '@/lib/api/ai-mentions'

import { AiMentionsToolbar } from './AiMentionsToolbar'
import { MentionsSummaryStrip } from './MentionsSummaryStrip'
import { QuestionsCard } from './QuestionsCard'
import { ShareCard } from './ShareCard'

function Notice({ title, hint }: { title: string; hint: string }): JSX.Element {
  return (
    <section className={`${PLAN_CARD} p-6 text-center`}>
      <p className="text-[14px] font-semibold text-[var(--cat-ink)]">{title}</p>
      <p className="mt-1 text-[12.5px] text-[var(--cat-ink-3)]">{hint}</p>
    </section>
  )
}

function Body({ data, state }: { data: AiMentions; state: AiMentionsState }): JSX.Element {
  if (!data.configured) {
    return (
      <Notice
        title="AI mentions aren’t set up"
        hint="DataForSEO isn’t configured on this server, so nothing has been measured."
      />
    )
  }
  const latest = data.latest
  if (!latest) {
    const failed = data.last_attempt?.status === 'failed'
    const hint = failed
      ? data.last_attempt?.error || 'The last refresh failed.'
      : 'Refresh to see which real AI questions mention you and your competitors.'
    return (
      <Notice title={state.running ? 'Refreshing…' : 'No AI mentions measured yet'} hint={hint} />
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <MentionsSummaryStrip latest={latest} />
      {latest.error ? (
        <p className="text-[12px] text-[var(--cat-ink-3)]">Some data is missing: {latest.error}</p>
      ) : null}
      {latest.players.length > 1 ? <ShareCard players={latest.players} /> : null}
      <QuestionsCard latest={latest} tracked={state.tracked} onTrack={state.track} />
    </div>
  )
}

/** Signals > AI mentions: what real AI answers say about you and your competitors. */
export function AiMentionsView(): JSX.Element {
  const state = useAiMentions()
  const { data, isLoading, isError, running, refresh, refreshError, setMarket } = state
  return (
    <div className="flex flex-col gap-4 pb-6">
      <DataState
        isLoading={isLoading}
        skeleton={<AnswersSkeleton />}
        isError={isError}
        isEmpty={!data}
        emptyTitle="No AI mentions yet"
      >
        {data ? (
          <>
            <AiMentionsToolbar
              data={data}
              running={running}
              onRefresh={refresh}
              onMarket={setMarket}
            />
            {refreshError ? (
              <p role="alert" className="text-[12.5px] text-[#b91c1c] dark:text-[#f87171]">
                {refreshError}
              </p>
            ) : null}
            <Body data={data} state={state} />
          </>
        ) : null}
      </DataState>
    </div>
  )
}

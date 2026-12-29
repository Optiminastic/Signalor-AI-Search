'use client'

import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { ActionDrawer } from '@/features/catalyst/components/outcomes/ActionDrawer'
import { ActionsTable } from '@/features/catalyst/components/outcomes/ActionsTable'
import { OutcomeFilters } from '@/features/catalyst/components/outcomes/OutcomeFilters'
import { OutcomesHeader } from '@/features/catalyst/components/outcomes/OutcomesHeader'
import { OutcomeSummaryStrip } from '@/features/catalyst/components/outcomes/OutcomeSummaryStrip'
import { StepBars } from '@/features/catalyst/components/outcomes/StepBars'
import { TrackerSetupCard } from '@/features/catalyst/components/outcomes/TrackerSetupCard'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { OutcomesSkeleton } from '@/features/catalyst/components/skeletons/OutcomesSkeleton'
import type { SignalAction } from '@/features/catalyst/signals/signals-types'
import {
  actionProgress,
  filterActions,
  summarize,
  type KindFilter,
  type ResultFilter,
} from '@/features/catalyst/signals/signals-view-model'
import { useSignalActions } from '@/hooks/useSignalActions'

/** How far each action has got. (Visits turning into sales are in Shopping > Insights.) */
function Progress({ actions }: { actions: SignalAction[] }): JSX.Element {
  return (
    <StepBars
      title="Action progress"
      subtitle="How far each action has got, from taken to cited"
      steps={actionProgress(actions)}
    />
  )
}

/** Signals → Outcomes → Actions: every action, what it caused, and how sure we are. */
export function OutcomesActionsView(): JSX.Element {
  const { actions, aiVisits, isSample, isLoading, isError } = useSignalActions()
  const [kind, setKind] = useState<KindFilter>('all')
  const [result, setResult] = useState<ResultFilter>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const open = actions.find(a => a.id === openId)
  return (
    <div className="flex flex-col gap-4 pb-6">
      <OutcomesHeader
        title="What your actions caused"
        subtitle="Every action Signalor or your team took, and what happened after it"
        isSample={isSample}
      />
      <TrackerSetupCard />
      <DataState
        isLoading={isLoading}
        skeleton={<OutcomesSkeleton />}
        isError={isError}
        isEmpty={actions.length === 0}
        emptyTitle="No actions yet"
        emptyHint="Actions appear here as Signalor's agents and your team complete work: backlinks, fixes, content and recommended tasks."
      >
        <OutcomeSummaryStrip summary={summarize(actions)} aiVisits={aiVisits} />
        <Progress actions={actions} />
        <section aria-label="Actions" className={PLAN_CARD}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cat-card-border)] px-4 py-3">
            <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Actions</h3>
            <OutcomeFilters kind={kind} result={result} onKind={setKind} onResult={setResult} />
          </div>
          <ActionsTable actions={filterActions(actions, { kind, result })} onOpen={setOpenId} />
        </section>
      </DataState>
      {open && <ActionDrawer action={open} onClose={() => setOpenId(null)} />}
    </div>
  )
}

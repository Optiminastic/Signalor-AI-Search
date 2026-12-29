'use client'

import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { ActionDrawer } from '@/features/catalyst/components/outcomes/ActionDrawer'
import { BacklinksTable } from '@/features/catalyst/components/outcomes/BacklinksTable'
import { OutcomesHeader } from '@/features/catalyst/components/outcomes/OutcomesHeader'
import { OutcomeSummaryStrip } from '@/features/catalyst/components/outcomes/OutcomeSummaryStrip'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { OutcomesSkeleton } from '@/features/catalyst/components/skeletons/OutcomesSkeleton'
import { backlinkRows, summarize } from '@/features/catalyst/signals/signals-view-model'
import { useSignalActions } from '@/hooks/useSignalActions'

const EMPTY = (
  <p className="px-4 py-12 text-center text-[13px] text-[var(--cat-ink-3)]">
    No backlinks yet. They appear here once the Growth Agent places them.
  </p>
)

/** Signals → Outcomes → Backlinks: the clicks and visits each placed link sent (sales are in Shopping). */
export function OutcomesBacklinksView(): JSX.Element {
  const { actions, isSample, isLoading, isError } = useSignalActions()
  const [openId, setOpenId] = useState<string | null>(null)
  const rows = backlinkRows(actions)
  const open = rows.find(a => a.id === openId)
  return (
    <div className="flex flex-col gap-4 pb-6">
      <OutcomesHeader
        title="What your backlinks earned"
        subtitle="Every link Signalor placed carries a tag, so each click is credited to the exact backlink"
        isSample={isSample}
      />
      <DataState
        isLoading={isLoading}
        skeleton={<OutcomesSkeleton />}
        isError={isError}
        isEmpty={false}
      >
        <OutcomeSummaryStrip summary={summarize(rows)} countLabel="Backlinks placed" />
        <section aria-label="Backlinks" className={PLAN_CARD}>
          {rows.length === 0 ? EMPTY : <BacklinksTable rows={rows} onOpen={setOpenId} />}
        </section>
      </DataState>
      {open && <ActionDrawer action={open} onClose={() => setOpenId(null)} />}
    </div>
  )
}

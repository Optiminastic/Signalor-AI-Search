'use client'

import { CitationList } from '@/features/catalyst/components/outcomes/CitationList'
import { ResultPill } from '@/features/catalyst/components/outcomes/ResultPill'
import { StageTimeline } from '@/features/catalyst/components/outcomes/StageTimeline'
import { WindowsTable } from '@/features/catalyst/components/outcomes/WindowsTable'
import { SideSheet } from '@/features/catalyst/components/SideSheet'
import {
  ACTOR_LABEL,
  KIND_LABEL,
  RESULT_HELP,
  type SignalAction,
} from '@/features/catalyst/signals/signals-types'

const SECTION = 'text-[11px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase'
const TAG =
  'rounded border border-[var(--cat-card-border)] bg-[var(--cat-hover)] px-1.5 py-px text-[11px] text-[var(--cat-ink-2)]'

function SheetHeader(): JSX.Element {
  return (
    <div className="min-w-0">
      <p className="text-[15px] font-semibold text-[var(--cat-ink)]">Action outcome</p>
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        What happened after this action, and how sure we are
      </p>
    </div>
  )
}

function Why({ action }: { action: SignalAction }): JSX.Element {
  return (
    <section className="flex flex-col gap-2">
      <h4 className={SECTION}>Why it reads</h4>
      <div className="flex flex-col gap-1.5 rounded-xl border border-[var(--cat-card-border)] p-3">
        <ResultPill result={action.result} />
        <p className="text-[12.5px] leading-snug text-[var(--cat-ink)]">{action.why}</p>
        <p className="text-[11.5px] text-[var(--cat-ink-3)]">{RESULT_HELP[action.result]}</p>
      </div>
    </section>
  )
}

/** One action: what it was, its timeline, before vs after, and why the result has its label. */
export function ActionDrawer({
  action,
  onClose,
}: {
  action: SignalAction
  onClose: () => void
}): JSX.Element {
  return (
    <SideSheet label={`Outcome of ${action.title}`} header={<SheetHeader />} onClose={onClose}>
      <div className="flex flex-col gap-6">
        <div>
          <p className="flex flex-wrap gap-1.5">
            <span className={TAG}>{KIND_LABEL[action.kind]}</span>
            <span className={TAG}>By {ACTOR_LABEL[action.actor]}</span>
            {action.placedOn && <span className={TAG}>On {action.placedOn}</span>}
          </p>
          <h3 className="mt-2 text-[17px] font-semibold text-[var(--cat-ink)]">{action.title}</h3>
          <p className="mt-0.5 font-mono text-[12px] text-[var(--cat-ink-3)]">{action.targetUrl}</p>
        </div>
        <section className="flex flex-col gap-2">
          <h4 className={SECTION}>Timeline</h4>
          <StageTimeline action={action} />
        </section>
        <section className="flex flex-col gap-2">
          <h4 className={SECTION}>Before vs after</h4>
          <WindowsTable rows={action.windows} />
        </section>
        <section className="flex flex-col gap-2">
          <h4 className={SECTION}>Cited in AI answers</h4>
          <CitationList citations={action.citations} />
        </section>
        <Why action={action} />
      </div>
    </SideSheet>
  )
}

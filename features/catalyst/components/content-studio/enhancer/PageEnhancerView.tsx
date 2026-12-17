'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { Loader2, Sparkles } from '@/lib/icons'

import { EnhancerNotices } from './EnhancerNotices'
import { EnhancerToolbar } from './EnhancerToolbar'
import type { SectionApply } from './SectionCard'
import { SectionsBoard } from './SectionsBoard'
import { usePageFindings, type PageFindingsState } from './usePageFindings'
import { usePageSections, type PageSectionsState } from './usePageSections'
import { useSectionApply } from './useSectionApply'

function ActionsWaiting({ count }: { count: number }): JSX.Element | null {
  if (count === 0) return null
  return (
    <p className="text-[12.5px] font-medium text-[#4f46e5] dark:text-[#a5b4fc]">
      {count} {count === 1 ? 'action' : 'actions'} on this page. Scan to fix{' '}
      {count === 1 ? 'it' : 'them'} with the agent.
    </p>
  )
}

function ScanPrompt({
  state,
  actions,
}: {
  state: PageSectionsState
  actions: number
}): JSX.Element {
  if (state.scanning) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] py-14 text-[13px] text-[var(--cat-ink-3)]">
        <Loader2 className="size-5 animate-spin" />
        Reading the page and writing each section. This takes about a minute.
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--cat-border)] bg-[var(--cat-card)] py-14 text-center">
      <ActionsWaiting count={actions} />
      <p className="max-w-md text-[13px] text-[var(--cat-ink-2)]">
        Scan this page to see its content as sections: what each one is missing and a rewrite that
        keeps its format.
      </p>
      <PrimaryButton icon={Sparkles} onClick={state.scan} disabled={!state.url}>
        Scan page with agent
      </PrimaryButton>
    </div>
  )
}

interface ApplyAll {
  state: PageSectionsState
  applier: SectionApply
  findings: PageFindingsState
}

async function applyAll({ state, applier, findings }: ApplyAll): Promise<void> {
  const fixed: number[] = []
  for (const s of state.audit?.sections ?? []) {
    if (s.edits.length === 0 || state.applied.has(s.index)) continue
    if (!(await applier.apply(s))) break
    state.markApplied(s.index)
    fixed.push(...s.fixes)
  }
  findings.markDone(fixed)
}

function EnhancerBody({ state, applier, findings }: ApplyAll): JSX.Element {
  if (state.audit && !state.scanning) {
    return (
      <SectionsBoard
        key={state.url}
        audit={state.audit}
        applied={state.applied}
        markApplied={state.markApplied}
        applier={applier}
        findings={findings}
        fixId={state.fixId}
      />
    )
  }
  if (state.auditLoading) {
    return (
      <DataState isLoading isError={false}>
        {null}
      </DataState>
    )
  }
  return <ScanPrompt state={state} actions={findings.findings.length} />
}

/** Tab 1: a brand page read as content sections, with gaps and format-keeping rewrites. */
export function PageEnhancerView(): JSX.Element {
  const { slug, run, email, isLoading } = useActiveProject()
  const state = usePageSections({ slug, email, runUrl: run?.url })
  const applier = useSectionApply({ slug, runUrl: run?.url, url: state.url })
  const findings = usePageFindings(state.url)

  if (!slug) {
    return (
      <DataState isLoading={isLoading} isError={false} isEmpty emptyTitle="Pick a brand first">
        {null}
      </DataState>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <EnhancerToolbar
        state={state}
        onApplyAll={() => void applyAll({ state, applier, findings })}
        canApply={applier.canApply}
      />
      <EnhancerNotices
        scanError={state.scanError}
        applyError={applier.error}
        applyNotice={applier.notice}
        audit={state.audit}
      />
      <EnhancerBody state={state} applier={applier} findings={findings} />
    </div>
  )
}

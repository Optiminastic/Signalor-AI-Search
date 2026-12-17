'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { Loader2, Sparkles } from '@/lib/icons'

import { EnhancerNotices } from './EnhancerNotices'
import { EnhancerToolbar } from './EnhancerToolbar'
import { PageFindings } from './PageFindings'
import type { SectionApply } from './SectionCard'
import { SectionsBoard } from './SectionsBoard'
import { usePageSections, type PageSectionsState } from './usePageSections'
import { useSectionApply } from './useSectionApply'

function ScanPrompt({ state }: { state: PageSectionsState }): JSX.Element {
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

async function applyAll(state: PageSectionsState, applier: SectionApply): Promise<void> {
  for (const s of state.audit?.sections ?? []) {
    if (s.edits.length === 0 || state.applied.has(s.index)) continue
    if (!(await applier.apply(s))) return
    state.markApplied(s.index)
  }
}

function EnhancerBody({
  state,
  applier,
}: {
  state: PageSectionsState
  applier: SectionApply
}): JSX.Element {
  if (state.audit && !state.scanning) {
    return (
      <SectionsBoard
        audit={state.audit}
        applied={state.applied}
        markApplied={state.markApplied}
        applier={applier}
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
  return <ScanPrompt state={state} />
}

/** Tab 1: a brand page read as content sections, with gaps and format-keeping rewrites. */
export function PageEnhancerView(): JSX.Element {
  const { slug, run, email, isLoading } = useActiveProject()
  const state = usePageSections({ slug, email, runUrl: run?.url })
  const applier = useSectionApply({ slug, runUrl: run?.url, url: state.url })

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
        onApplyAll={() => void applyAll(state, applier)}
        canApply={applier.canApply}
      />
      <EnhancerNotices
        scanError={state.scanError}
        applyError={applier.error}
        applyNotice={applier.notice}
        audit={state.audit}
      />
      <PageFindings url={state.url} applied={state.applied.size > 0} />
      <EnhancerBody state={state} applier={applier} />
    </div>
  )
}

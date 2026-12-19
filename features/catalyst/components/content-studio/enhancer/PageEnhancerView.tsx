'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { useActiveProject } from '@/hooks/useActiveProject'

import { EnhancerNotices } from './EnhancerNotices'
import { EnhancerToolbar } from './EnhancerToolbar'
import { EnhancerWorkspace } from './EnhancerWorkspace'
import { usePageFindings } from './usePageFindings'
import { usePageSections, type PageSectionsState } from './usePageSections'
import { useSectionApply } from './useSectionApply'

/** Remount the workspace when the page changes or its scan arrives, to focus its first section. */
function workspaceKey(state: PageSectionsState): string {
  return `${state.url}:${state.scanning || !state.audit ? 'none' : state.audit.sections.length}`
}

/** Tab 1: a brand page shown as it looks, read as sections with gaps and rewrites. */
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
      <EnhancerToolbar state={state} />
      <EnhancerNotices
        scanError={state.scanError}
        applyError={applier.error}
        applyNotice={applier.notice}
        audit={state.audit}
      />
      {state.url && (
        <EnhancerWorkspace
          key={workspaceKey(state)}
          slug={slug}
          email={email}
          state={state}
          applier={applier}
          findings={findings}
        />
      )}
    </div>
  )
}

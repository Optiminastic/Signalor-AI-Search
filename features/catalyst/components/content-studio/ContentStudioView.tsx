'use client'

import { CalendarView } from '@/features/catalyst/components/content-studio/CalendarView'
import { DraftsWorkspace } from '@/features/catalyst/components/content-studio/DraftsWorkspace'
import { useStudioParams } from '@/features/catalyst/components/content-studio/studio-params'
import { StudioTabs } from '@/features/catalyst/components/content-studio/StudioTabs'
import { ContentOptimisationView } from '@/features/catalyst/components/optimisation/ContentOptimisationView'

/** Optimize → Content: the page editor for live pages, and the agent's new-page drafts. */
export function ContentStudioView(): JSX.Element {
  const studio = useStudioParams()
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-[18px] font-semibold text-[var(--cat-ink)]">
          Content Studio
          <span className="rounded bg-[#e04a3d] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">
            AGENT
          </span>
        </h1>
        <p className="mt-0.5 text-[13px] text-[var(--cat-ink-3)]">
          Improve live pages and review new pages the agent writes from your Brand Profile.
        </p>
      </div>
      <StudioTabs active={studio.tab} onSelect={tab => studio.go({ tab })} />
      {studio.tab === 'enhance' && <ContentOptimisationView />}
      {studio.tab === 'drafts' && <DraftsWorkspace studio={studio} />}
      {studio.tab === 'calendar' && (
        <CalendarView onOpenDraft={id => studio.go({ tab: 'drafts', draft: id })} />
      )}
    </div>
  )
}

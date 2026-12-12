'use client'

import { useEffect, useRef } from 'react'

import { DraftEditor } from '@/features/catalyst/components/content-studio/DraftEditor'
import { DraftsTable } from '@/features/catalyst/components/content-studio/DraftsTable'
import { GapsSection } from '@/features/catalyst/components/content-studio/GapsSection'
import type { StudioParams } from '@/features/catalyst/components/content-studio/studio-params'
import { useActiveProject } from '@/hooks/useActiveProject'
import { draftErrorMessage, useCreateDraft } from '@/hooks/useContentDrafts'
import { ArrowLeft, Loader2 } from '@/lib/icons'

/**
 * Arriving from Actions with `?action=<id>`: start (or reopen) that action's
 * draft once, then switch the URL to the draft so a refresh doesn't start another.
 */
function useDraftFromAction(studio: StudioParams): ReturnType<typeof useCreateDraft> {
  const { slug, email } = useActiveProject()
  const create = useCreateDraft()
  const started = useRef<number | null>(null)
  const { actionId, draftId, go } = studio

  useEffect(() => {
    if (!actionId || draftId || !slug || !email || started.current === actionId) return
    started.current = actionId
    create.mutate({ action_id: actionId }, { onSuccess: d => go({ tab: 'drafts', draft: d.id }) })
  }, [actionId, draftId, slug, email, create, go])

  return create
}

function Placeholder({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <div className="grid min-h-[320px] place-items-center rounded-2xl border border-dashed border-[var(--cat-border)] px-6 text-center text-[13px] text-[var(--cat-ink-3)]">
      {children}
    </div>
  )
}

function BackLink({ onClick }: { onClick: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 self-start text-[12px] font-medium text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
    >
      <ArrowLeft size={13} />
      All drafts
    </button>
  )
}

/** "New pages": content gaps and the drafts list, or one draft open for review. */
export function DraftsWorkspace({ studio }: { studio: StudioParams }): JSX.Element {
  const create = useDraftFromAction(studio)
  const open = (id: number): void => studio.go({ tab: 'drafts', draft: id })
  const back = (): void => studio.go({ tab: 'drafts' })

  if (studio.draftId) {
    return (
      <div className="flex flex-col gap-3">
        <BackLink onClick={back} />
        <DraftEditor key={studio.draftId} id={studio.draftId} />
      </div>
    )
  }
  if (create.isError) {
    return (
      <Placeholder>
        {draftErrorMessage(create.error, 'Could not start the draft. Please try again.')}
      </Placeholder>
    )
  }
  if (studio.actionId) {
    return (
      <Placeholder>
        <span className="inline-flex items-center gap-2">
          <Loader2 size={14} className="animate-spin" />
          Starting the draft…
        </span>
      </Placeholder>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <GapsSection onDrafted={open} />
      <DraftsTable onOpen={open} />
    </div>
  )
}

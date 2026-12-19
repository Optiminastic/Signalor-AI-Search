'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { useActiveProject } from '@/hooks/useActiveProject'
import { draftErrorMessage, useCreateDraft } from '@/hooks/useContentDrafts'

export interface ArticleFromAction {
  /** True while the agent starts the page for the linked action. */
  drafting: boolean
  error: string | null
}

/**
 * Arriving from Actions with `?action=<id>` ("Draft with Agent"): start (or reopen)
 * that action's page once, open it, and swap the address to `?article=<id>` so a
 * refresh opens the same article instead of starting another.
 */
export function useArticleFromAction(open: (id: number) => void): ArticleFromAction {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const { slug, email } = useActiveProject()
  const create = useCreateDraft()
  const started = useRef<number | null>(null)
  const raw = Number(params.get('action'))
  const actionId = Number.isInteger(raw) && raw > 0 ? raw : null

  useEffect(() => {
    if (!actionId || !slug || !email || started.current === actionId) return
    started.current = actionId
    create.mutate(
      { action_id: actionId },
      {
        onSuccess: draft => {
          open(draft.id)
          router.replace(`${pathname}?article=${draft.id}`)
        },
      },
    )
  }, [actionId, slug, email, create, open, router, pathname])

  return {
    drafting: create.isPending,
    error: create.isError ? draftErrorMessage(create.error, 'Could not start this page.') : null,
  }
}

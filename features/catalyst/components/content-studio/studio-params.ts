'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

export type StudioTab = 'enhance' | 'drafts' | 'calendar'

export interface StudioParams {
  tab: StudioTab
  actionId: number | null
  draftId: number | null
  /** Replace the Content page's query (tab, action, draft) without a new history entry. */
  go: (next: { tab: StudioTab; draft?: number | null }) => void
}

function positiveInt(value: string | null): number | null {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

function studioTab(raw: string | null, openingDraft: boolean): StudioTab {
  if (openingDraft || raw === 'drafts') return 'drafts'
  return raw === 'calendar' ? 'calendar' : 'enhance'
}

/** The Content page's state lives in the URL, so Actions can link straight into a draft. */
export function useStudioParams(): StudioParams {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const actionId = positiveInt(params.get('action'))
  const draftId = positiveInt(params.get('draft'))
  const tab = studioTab(params.get('tab'), Boolean(actionId || draftId))

  const go = useCallback(
    (next: { tab: StudioTab; draft?: number | null }) => {
      const q = new URLSearchParams({ tab: next.tab })
      if (next.draft) q.set('draft', String(next.draft))
      router.replace(`${pathname}?${q.toString()}`, { scroll: false })
    },
    [pathname, router],
  )

  return { tab, actionId, draftId, go }
}

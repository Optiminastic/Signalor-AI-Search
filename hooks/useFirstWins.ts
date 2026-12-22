'use client'

import { useMemo } from 'react'

import { buildFirstWins, hasFinishedDraft, type FirstWin } from '@/features/catalyst/first-wins'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useAgentPlan } from '@/hooks/useAgentPlan'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useDraftList } from '@/hooks/useContentDrafts'
import { useFirstWinsStore } from '@/stores/useFirstWinsStore'

interface UseFirstWinsResult {
  wins: FirstWin[]
  completed: number
  total: number
  allDone: boolean
}

/** The three First 3 Wins, with completion read from the plan, the drafts and the bot check flag. */
export function useFirstWins(): UseFirstWinsResult {
  const { slug } = useActiveProject()
  const brandPath = useBrandPath()
  const { plan } = useAgentPlan()
  const { drafts } = useDraftList()
  const botChecked = useFirstWinsStore(s => Boolean(slug) && s.botCheckedSlugs.includes(slug ?? ''))

  return useMemo(() => {
    const wins = buildFirstWins({
      brandPath,
      botChecked,
      headingOrSchemaFixed: plan?.wins.h1_or_schema_fixed ?? false,
      hasFinishedDraft: hasFinishedDraft(drafts.map(d => d.status)),
    })
    const completed = wins.filter(w => w.done).length
    return { wins, completed, total: wins.length, allDone: completed === wins.length }
  }, [brandPath, botChecked, plan, drafts])
}

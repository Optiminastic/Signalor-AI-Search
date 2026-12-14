'use client'

import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'

import {
  anyDrafting,
  outreachCards,
  type OutreachCard,
} from '@/features/catalyst/components/agent-page/outreach-cards'
import { useAgentApprovals } from '@/hooks/useAgentApprovals'
import { listPlanTaskActions } from '@/lib/api/agent-mode-approvals'
import { queryKeys } from '@/lib/query-keys'

/** While drafts are being written (a minute or two each), look again this often. */
const DRAFTING_REFRESH_MS = 4_000

/** Live cards for the tasks a chat reply started drafting. */
export function useOutreachCards(orgSlug: string, taskIds: number[]): OutreachCard[] {
  const approvals = useAgentApprovals(orgSlug)
  const tasks = useQuery({
    queryKey: queryKeys.agentMode.planActions(orgSlug),
    queryFn: () => listPlanTaskActions(orgSlug),
    enabled: Boolean(orgSlug) && taskIds.length > 0,
    refetchInterval: q =>
      anyDrafting(outreachCards(taskIds, q.state.data ?? [], [])) ? DRAFTING_REFRESH_MS : false,
  })
  const cards = outreachCards(taskIds, tasks.data ?? [], approvals.pending)
  // A draft that just landed has its subject in the approvals list: load it.
  const drafted = cards.filter(c => c.state !== 'drafting').length
  const { refresh } = approvals
  useEffect(() => {
    if (drafted > 0) refresh()
  }, [drafted, refresh])
  return cards
}

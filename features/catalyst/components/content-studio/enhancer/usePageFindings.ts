'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { getPageFindings, type PageFinding } from '@/lib/api/content-sections'
import { updateActionStatus } from '@/lib/api/tasks'
import { queryKeys } from '@/lib/query-keys'

export interface PageFindingsState {
  findings: PageFinding[]
  /** The open actions among these ids (a section's fixes), in the page's order. */
  openOf: (ids: number[]) => PageFinding[]
  markDone: (actionIds: number[]) => void
  marking: boolean
  error: string
}

/** The page's open Actions, and marking them done once the rewrite fixed them. */
export function usePageFindings(url: string): PageFindingsState {
  const { slug, email } = useActiveProject()
  const queryClient = useQueryClient()
  const key = ['content-sections', 'findings', slug, url]
  const query = useQuery({
    queryKey: key,
    enabled: Boolean(slug && email && url),
    queryFn: () => getPageFindings(slug as string, email as string, url),
  })
  const done = useMutation({
    mutationFn: (ids: number[]) =>
      Promise.all(ids.map(id => updateActionStatus(id, 'completed', email ?? ''))),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: key })
      void queryClient.invalidateQueries({ queryKey: queryKeys.catalyst.agentPlan(slug ?? '') })
    },
  })
  const findings = query.data ?? []
  const openOf = (ids: number[]): PageFinding[] => findings.filter(f => ids.includes(f.action_id))
  return {
    findings,
    openOf,
    markDone: ids => {
      const open = openOf(ids).map(f => f.action_id)
      if (open.length > 0) done.mutate(open)
    },
    marking: done.isPending,
    error: done.isError ? "Couldn't mark them done. Try again." : '',
  }
}

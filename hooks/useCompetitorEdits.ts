'use client'

import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'

import { addCompetitor, removeCompetitor, type NewCompetitor } from '@/lib/api/competitors'
import { queryKeys } from '@/lib/query-keys'

interface CompetitorEdits {
  add: (competitor: NewCompetitor) => Promise<unknown>
  remove: (id: number) => Promise<unknown>
  isAdding: boolean
  removingId: number | null
  addError: string | null
}

/** Everything that shows competitors: the list, the live leaderboard, the stored audit. */
function refresh(client: QueryClient, slug: string): void {
  void client.invalidateQueries({ queryKey: queryKeys.catalyst.competitors(slug) })
  void client.invalidateQueries({ queryKey: ['catalyst', 'overview-kpis'] })
  void client.invalidateQueries({ queryKey: ['catalyst', 'site-audit', slug] })
}

/** Add or remove a competitor; the brand keeps the change on every later analysis. */
export function useCompetitorEdits(slug: string | undefined): CompetitorEdits {
  const client = useQueryClient()
  const target = slug ?? ''
  const adding = useMutation({
    mutationFn: (competitor: NewCompetitor) => addCompetitor(target, competitor),
    onSuccess: () => refresh(client, target),
  })
  const removing = useMutation({
    mutationFn: (id: number) => removeCompetitor(target, id),
    onSuccess: () => refresh(client, target),
  })
  return {
    add: adding.mutateAsync,
    remove: removing.mutateAsync,
    isAdding: adding.isPending,
    removingId: removing.isPending ? (removing.variables ?? null) : null,
    addError: adding.error instanceof Error ? adding.error.message : null,
  }
}
